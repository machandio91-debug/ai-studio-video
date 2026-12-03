#!/usr/bin/env python3
"""
Realistic AI video pipeline (open-source, runs on Google Colab GPU).

  project.json  ->  narration (Kokoro TTS)  ->  one AI clip per shot (LTX-Video or Wan 2.1)
                ->  edit to narration length  ->  music + captions  ->  final.mp4

Usage:
  python pipeline.py project.json --out /content/drive/MyDrive/ai_videos [--engine ltx|wan|dummy]

Everything is cached in the output folder, so if Colab disconnects you can just run it again
and it continues from the last finished clip.
"""
import argparse, json, math, os, re, shutil, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# ---------------------------------------------------------------- helpers
def log(*a):
    print(time.strftime('[%H:%M:%S]'), *a, flush=True)

def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r.returncode != 0:
        raise RuntimeError('command failed: ' + ' '.join(cmd) + '\n' + r.stderr[-2000:])
    return r.stdout

def probe_duration(path):
    out = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', path])
    return float(out.strip())

def split_sentences(text):
    return [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9"])', text) if s.strip()]

def srt_time(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h:02}:{m:02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}'

# ---------------------------------------------------------------- 1. narration
KOKORO_URLS = {
    'kokoro-v1.0.onnx': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx',
    'voices-v1.0.bin': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin',
}

def ensure_kokoro(model_dir):
    os.makedirs(model_dir, exist_ok=True)
    for name, url in KOKORO_URLS.items():
        p = os.path.join(model_dir, name)
        if not os.path.exists(p) or os.path.getsize(p) < 1_000_000:
            log('downloading', name)
            run(['curl', '-sSfL', '-o', p, url])
    return os.path.join(model_dir, 'kokoro-v1.0.onnx'), os.path.join(model_dir, 'voices-v1.0.bin')

def make_narration(project, work, model_dir):
    """Per-sentence TTS so we know exact timings. Returns timeline list."""
    tl_path = os.path.join(work, 'timeline.json')
    wav_path = os.path.join(work, 'narration.wav')
    if os.path.exists(tl_path) and os.path.exists(wav_path):
        log('narration: cached'); return json.load(open(tl_path))
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    m, v = ensure_kokoro(model_dir)
    k = Kokoro(m, v)
    voice = project.get('voice', 'am_michael'); speed = float(project.get('speed', 0.92))
    lang = project.get('lang', 'en-us')
    gap, lead, tail = 0.45, 0.6, 1.4
    SR = 24000; chunks = []; t = 0.0; timeline = []
    sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
    for i, sc in enumerate(project['scenes']):
        entry = {'index': i, 'title': sc.get('title', ''), 'start': t, 'sents': []}
        chunks.append(sil(lead)); t += lead
        for s in split_sentences(sc['narration']):
            a, sr = k.create(s, voice=voice, speed=speed, lang=lang)
            a = a.astype(np.float32)
            if sr != SR:  # simple resample if ever needed
                import numpy as _n
                a = _n.interp(_n.linspace(0, len(a), int(len(a) * SR / sr)), _n.arange(len(a)), a).astype(np.float32)
            entry['sents'].append({'text': s, 'start': t, 'end': t + len(a) / SR})
            chunks.append(a); t += len(a) / SR
            chunks.append(sil(gap)); t += gap
        chunks.append(sil(tail)); t += tail
        entry['dur'] = t - entry['start']; timeline.append(entry)
        log(f'narration scene {i + 1}/{len(project["scenes"])}: {entry["dur"]:.1f}s')
    sf.write(wav_path, np.concatenate(chunks), SR)
    json.dump(timeline, open(tl_path, 'w'), indent=1)
    # captions
    lines = []; n = 1
    for sc in timeline:
        for se in sc['sents']:
            lines.append(f"{n}\n{srt_time(se['start'])} --> {srt_time(se['end'])}\n{se['text']}\n"); n += 1
    open(os.path.join(work, 'captions.srt'), 'w').write('\n'.join(lines))
    log(f'narration total: {t / 60:.1f} min')
    return timeline

# ---------------------------------------------------------------- 2. clips
ENGINE_DEFAULTS = {
    # LTX-Video: fast, works on a free Colab T4 (with offload). width/height divisible by 32, frames = 8k+1
    'ltx': dict(model='Lightricks/LTX-Video', width=768, height=448, num_frames=121, fps=24, steps=40, guidance=3.0),
    # Wan 2.1 1.3B: better realism, slower. Best on Colab L4/A100. frames = 4k+1
    'wan': dict(model='Wan-AI/Wan2.1-T2V-1.3B-Diffusers', width=832, height=480, num_frames=81, fps=16, steps=30, guidance=5.0),
    # Wan 2.2 TI2V-5B (Apache-2.0): newer, sharper 720p. Needs a 24 GB GPU for speed; on a free 16 GB T4 it runs with offload, slowly.
    'wan22': dict(model='Wan-AI/Wan2.2-TI2V-5B-Diffusers', width=1280, height=704, num_frames=121, fps=24, steps=40, guidance=5.0),
    'dummy': dict(width=768, height=448, num_frames=121, fps=24),
    # 2D flat-vector animation from original templates (no GPU). One 5 s clip per shot.
    'anim2d': dict(width=1920, height=1080, fps=30, seconds=5),
}
DEFAULT_NEG = ('worst quality, low quality, blurry, jittery, distorted, deformed, inconsistent motion, '
               'watermark, text, logo, subtitles, cartoon, illustration, extra limbs, bad hands, morphing')

class Engine:
    def __init__(self, name, settings, aspect):
        self.name = name
        self.cfg = dict(ENGINE_DEFAULTS[name]); self.cfg.update(settings or {})
        if aspect == '9:16':
            self.cfg['width'], self.cfg['height'] = self.cfg['height'], self.cfg['width']
        self.pipe = None

    def load(self):
        if self.name == 'anim2d':
            if self.pipe is None:
                sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'anim2d'))
                from anim2d import Anim2D
                c = self.cfg; self.pipe = Anim2D(c['width'], c['height'], c['fps'], c['seconds'], c.get('palette', 0), log=log)
            return
        if self.name == 'dummy' or self.pipe is not None:
            return
        import torch
        dtype = torch.bfloat16 if torch.cuda.is_available() and torch.cuda.is_bf16_supported() else torch.float16
        log(f'loading {self.name} model ({self.cfg["model"]}) dtype={dtype}  — first time downloads several GB')
        if self.name == 'ltx':
            from diffusers import LTXPipeline
            pipe = LTXPipeline.from_pretrained(self.cfg['model'], torch_dtype=dtype)
        else:
            from diffusers import AutoencoderKLWan, WanPipeline
            vae = AutoencoderKLWan.from_pretrained(self.cfg['model'], subfolder='vae', torch_dtype=torch.float32)
            pipe = WanPipeline.from_pretrained(self.cfg['model'], vae=vae, torch_dtype=dtype)
        vram = torch.cuda.get_device_properties(0).total_memory / 2**30 if torch.cuda.is_available() else 0
        if vram < 30:
            pipe.enable_model_cpu_offload()   # fits 16-24 GB GPUs
        else:
            pipe.to('cuda')
        try:
            pipe.vae.enable_tiling()
        except Exception:
            pass
        self.pipe = pipe

    def generate(self, prompt, negative, seed, out_path, meta=None):
        c = self.cfg
        if self.name == 'anim2d':
            self.load(); meta = meta or {}
            used = self.pipe.render(out_path, scene=meta.get('scene'), label=meta.get('label', ''), text_for_route=meta.get('shot', prompt), seed=seed, context=meta.get('context', ''))
            log(f'   2D scene: {used}' + (f" | label: {meta.get('label')}" if meta.get('label') else ''))
            return
        if self.name == 'dummy':
            # placeholder clip for testing the edit without a GPU
            col = ['0x6b8e4e', '0xc9a46b', '0x4f7ea8', '0x8a5a3b', '0xd9b97a'][seed % 5]
            run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
                 f'color=c={col}:s={c["width"]}x{c["height"]}:r={c["fps"]}:d={c["num_frames"] / c["fps"]:.3f}',
                 '-vf', f'drawbox=x=\'mod(t*120,{c["width"]})\':y={c["height"] // 3}:w=80:h=80:color=white@0.8:t=fill',
                 '-pix_fmt', 'yuv420p', out_path])
            return
        import torch
        from diffusers.utils import export_to_video
        self.load()
        g = torch.Generator(device='cpu').manual_seed(seed)
        out = self.pipe(prompt=prompt, negative_prompt=negative, width=c['width'], height=c['height'],
                        num_frames=c['num_frames'], num_inference_steps=c['steps'], guidance_scale=c['guidance'],
                        generator=g).frames[0]
        tmp = out_path + '.tmp.mp4'
        export_to_video(out, tmp, fps=c['fps'])
        os.replace(tmp, out_path)  # only a fully written clip counts as done

def make_clips(project, work, engine, stock=None):
    """engine may be None (stock-only). stock may be None (AI-only)."""
    clip_dir = os.path.join(work, 'clips'); os.makedirs(clip_dir, exist_ok=True)
    style = project.get('style', '')
    negative = project.get('negative', DEFAULT_NEG)
    credits_path = os.path.join(work, 'stock_credits.json')
    if stock is not None and os.path.exists(credits_path):
        stock.credits = json.load(open(credits_path)); stock.used = {c['id'] for c in stock.credits}
    jobs = []
    for i, sc in enumerate(project['scenes']):
        queries = sc.get('stock_queries') or []
        visuals = sc.get('visuals') or []
        for j, shot in enumerate(sc['shots']):
            vis = visuals[j] if j < len(visuals) and isinstance(visuals[j], dict) else {}
            jobs.append((i, j, shot, queries[j] if j < len(queries) else None, sc.get('title'), {**vis, 'shot': shot, 'context': f"{sc.get('title', '')} {sc.get('narration', '')}"}))
    t0 = time.time(); last_ok = None
    for n, (i, j, shot, query, scene_title, meta) in enumerate(jobs):
        path = os.path.join(clip_dir, f's{i:02d}_{j:02d}.mp4')
        if os.path.exists(path):
            last_ok = path; continue
        log(f'clip {n + 1}/{len(jobs)}  scene {i + 1} shot {j + 1}: {shot[:70]}')
        if stock is not None:
            c = stock.find_and_download(shot, path, query=query, fallback=scene_title)
            if c:
                json.dump(stock.credits, open(credits_path, 'w'), indent=1)
                log(f'   stock: {c["source"]} ({c["query"]})'); last_ok = path; continue
            log('   no stock match')
        if engine is not None:
            prompt = shot if not style else f'{shot}. {style}'
            engine.generate(prompt, negative, seed=1000 + i * 37 + j, out_path=path, meta=meta)
            log(f'   clip done ({(time.time() - t0) / 60:.1f} min so far)'); last_ok = path; continue
        if last_ok:  # stock-only and nothing found: reuse the previous clip so the video still completes
            shutil.copy(last_ok, path); log('   reused previous clip')
        else:
            raise RuntimeError('no stock footage found for the first shot and no AI engine to fall back on')
    log(f'all {len(jobs)} clips ready')
    return clip_dir

# ---------------------------------------------------------------- 3. edit
def make_music(path, seconds):
    """Original calm ambient bed (no copyrighted music)."""
    import numpy as np, soundfile as sf
    SR = 44100; n = int(seconds * SR); t = np.arange(n) / SR; out = np.zeros(n, np.float32)
    nf = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]
    bar = 4.0
    for k in range(int(seconds / bar) + 1):
        s = int(k * bar * SR)
        if s >= n: break
        L = min(int((bar + 2) * SR), n - s); x = np.arange(L) / SR
        env = np.minimum(1, x / 1.5) * np.minimum(1, np.maximum(0, (bar + 2 - x) / 2))
        for m in prog[k % 4]:
            f = nf(m - 12)
            out[s:s + L] += (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * env * 0.04
        for j in range(4):
            ps = s + int(j * SR); L2 = min(int(1.5 * SR), n - ps)
            if L2 <= 0: continue
            x2 = np.arange(L2) / SR
            out[ps:ps + L2] += np.sin(2 * np.pi * nf(prog[k % 4][j] + 12) * x2) * np.exp(-x2 * 3) * 0.02
    d = int(0.33 * SR)
    for j in range(3): out[d * (j + 1):] += out[:-d * (j + 1)] * 0.25 / (j + 1)
    out *= np.minimum(1, t / 3) * np.minimum(1, (seconds - t) / 4)
    out /= max(1e-6, np.abs(out).max()); out *= 0.2
    sf.write(path, out, SR)

def assemble(project, work, timeline, clip_dir, out_dir, engine):
    W, H = (1080, 1920) if project.get('aspect') == '9:16' else (1920, 1080)
    seg_dir = os.path.join(work, 'segments'); os.makedirs(seg_dir, exist_ok=True)
    segs = []
    for i, sc in enumerate(project['scenes']):
        dur = timeline[i]['dur']; shots = sc['shots']; per = dur / len(shots)
        for j in range(len(shots)):
            clip = os.path.join(clip_dir, f's{i:02d}_{j:02d}.mp4')
            seg = os.path.join(seg_dir, f'seg_{i:02d}_{j:02d}.mp4')
            clen = probe_duration(clip)
            k = min(1.5, max(1.0, per / clen))          # gentle slow-motion before looping
            zoom = "zoompan=z='min(zoom+0.0006,1.08)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=%dx%d:fps=30" % (W, H)
            vf = [f'setpts={k:.4f}*PTS', f'scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos',
                  f'crop={W}:{H}', 'fps=30', zoom]
            if j == 0: vf.append('fade=t=in:st=0:d=0.4')
            if j == len(shots) - 1: vf.append(f'fade=t=out:st={max(0, per - 0.4):.3f}:d=0.4')
            vf.append('format=yuv420p')
            run(['ffmpeg', '-y', '-loglevel', 'error', '-stream_loop', '-1', '-i', clip, '-t', f'{per:.3f}',
                 '-vf', ','.join(vf), '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', seg])
            segs.append(seg)
        log(f'edited scene {i + 1}/{len(project["scenes"])}')
    lst = os.path.join(seg_dir, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{os.path.basename(s)}'\n" for s in segs))
    video = os.path.join(work, 'video_only.mp4')
    run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video])

    total = timeline[-1]['start'] + timeline[-1]['dur']
    narration = os.path.join(work, 'narration.wav')
    music = project.get('music', 'auto')
    inputs = ['-i', video, '-i', narration]; fc = '[1:a]aresample=44100[v]'; mixin = '[v]'
    if music:
        mpath = os.path.join(work, 'music.wav')
        if music == 'auto':
            if not os.path.exists(mpath): make_music(mpath, total)
        else:
            mpath = music
        inputs += ['-stream_loop', '-1', '-i', mpath]
        fc += f';[2:a]volume={float(project.get("music_volume", 0.45))},atrim=0:{total:.3f}[m];[v][m]amix=inputs=2:duration=first:normalize=0'
        mixin = ''
    fc += (',' if mixin == '' else ';[v]anull,') + 'alimiter=limit=0.95[a]'
    name = re.sub(r'[^A-Za-z0-9]+', '_', project.get('title', 'video')).strip('_') or 'video'
    final = os.path.join(out_dir, name + '.mp4')
    vargs = ['-c:v', 'copy']
    srt = os.path.join(work, 'captions.srt')
    if project.get('burn_captions'):
        style = "FontName=DejaVu Sans,FontSize=16,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Shadow=0,MarginV=40"
        vargs = ['-vf', f"subtitles={srt}:force_style='{style}'", '-c:v', 'libx264', '-preset', 'medium', '-crf', '19']
    run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
         *vargs, '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final])
    shutil.copy(srt, os.path.join(out_dir, name + '_captions.srt'))
    cp = os.path.join(work, 'stock_credits.json')
    if os.path.exists(cp):
        rows = json.load(open(cp))
        lines = ['Stock footage used (free licenses; credit is appreciated):'] + [f"- {r['source']}: {r['author']} {r['page']}" for r in rows]
        open(os.path.join(out_dir, name + '_sources.txt'), 'w').write('\n'.join(lines) + '\n')
    log(f'FINAL VIDEO: {final}  ({probe_duration(final) / 60:.2f} min)')
    return final

# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project'); ap.add_argument('--out', default='output')
    ap.add_argument('--engine', default=None, help='anim2d | stock | hybrid | ltx | wan | wan22 | dummy (overrides project)')
    ap.add_argument('--models', default=os.path.expanduser('~/.cache/kokoro'))
    a = ap.parse_args()
    project = json.load(open(a.project))
    eng_name = a.engine or project.get('engine', 'ltx')
    name = re.sub(r'[^A-Za-z0-9]+', '_', project.get('title', 'video')).strip('_') or 'video'
    work = os.path.join(a.out, name + '_work'); os.makedirs(work, exist_ok=True)
    log(f'project: {project.get("title")}  engine: {eng_name}  scenes: {len(project["scenes"])}  '
        f'shots: {sum(len(s["shots"]) for s in project["scenes"])}')
    timeline = make_narration(project, work, a.models)
    stock = None; engine = None
    if eng_name in ('stock', 'hybrid'):
        from stock import StockSource
        stock = StockSource(project.get('aspect', '16:9'), log=log)
        if not stock.available():
            if eng_name == 'stock':
                raise SystemExit('No PEXELS_API_KEY / PIXABAY_API_KEY set. Add a free key, or use --engine ltx.')
            log('no stock keys found: hybrid will use AI clips only'); stock = None
    if eng_name != 'stock':
        ai = project.get('ai_engine', 'ltx') if eng_name in ('stock', 'hybrid') else eng_name
        settings = dict(project.get('engine_settings', {}).get(ai) or {})
        if ai == 'anim2d': settings.setdefault('palette', project.get('palette', sum(map(ord, project.get('title', ''))) % 4))
        engine = Engine(ai, settings, project.get('aspect', '16:9'))
    clip_dir = make_clips(project, work, engine, stock)
    assemble(project, work, timeline, clip_dir, a.out, engine)

if __name__ == '__main__':
    main()
