"""Desert Crops World: one Short a day, fully free.

  python desert_daily/daily.py next                       -> writes work/job.json (first job not done), prints its id
  python desert_daily/daily.py kernel work/kernel <user>  -> writes a Kaggle GPU notebook that makes the AI clips (Wan)
  python desert_daily/daily.py dummy-clips work/clips     -> coloured test clips (no GPU), to test the edit
  python desert_daily/daily.py build work/clips work/final.mp4   -> Kokoro voice + clips + text + ambience
  python desert_daily/daily.py ready work/final.mp4 YYYY-MM-DD   -> ready/desert-<id>/ (video.mp4 + info.json, publish 8 PM PKT)
  python desert_daily/daily.py done                       -> marks the job done in state.json
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
WORK = os.path.join(ROOT, 'work')
FONT_CANDIDATES = ['/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',
                   '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
KOKORO_URLS = {
    'kokoro-v1.0.onnx': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx',
    'voices-v1.0.bin': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin',
}
W, H, FPS = 1080, 1920, 30


def run(cmd):
    print('+', ' '.join(cmd) if len(' '.join(cmd)) < 300 else cmd[0] + ' ...', flush=True)
    subprocess.run(cmd, check=True)


def load(p, default=None):
    if not os.path.exists(p):
        return default
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def save(p, data):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def jobs():
    return load(os.path.join(HERE, 'jobs.json'))


def state():
    return load(os.path.join(HERE, 'state.json'), {'done': [], 'log': []})


def current_job():
    j = load(os.path.join(WORK, 'job.json'))
    if not j:
        sys.exit('no work/job.json: run "next" first')
    return j


# ------------------------------------------------------------------ next
def cmd_next():
    all_jobs, st = jobs(), state()
    for j in all_jobs['jobs']:
        if j['id'] not in st['done']:
            j = dict(j, style=all_jobs['style'], negative=all_jobs['negative'])
            assert len(j['lines']) == len(j['prompts']) and 6 <= len(j['lines']) <= 10, j['id']
            save(os.path.join(WORK, 'job.json'), j)
            print(j['id'])
            return
    sys.exit('QUEUE EMPTY: add new jobs to desert_daily/jobs.json')


# ------------------------------------------------------------------ kaggle kernel
KERNEL = r'''
import json, os, subprocess, time
subprocess.run("pip install -q -U diffusers transformers accelerate ftfy imageio imageio-ffmpeg", shell=True, check=True)
import torch
from torch.nn.attention import sdpa_kernel, SDPBackend
from diffusers import AutoencoderKLWan, WanPipeline
from diffusers.utils import export_to_video
JOB = json.loads(%(job)r)
MODEL = JOB.get("model", "Wan-AI/Wan2.1-T2V-1.3B-Diffusers")
t0 = time.time()
vae = AutoencoderKLWan.from_pretrained(MODEL, subfolder="vae", torch_dtype=torch.float32)
# T4 (sm75) has no fast bf16 attention: SDPA falls back to the "math" kernel and needs ~48 GB. Use fp16 there.
dtype = torch.bfloat16 if torch.cuda.get_device_capability()[0] >= 8 else torch.float16
print("gpu", torch.cuda.get_device_name(0), "dtype", dtype, flush=True)
pipe = WanPipeline.from_pretrained(MODEL, vae=vae, torch_dtype=dtype)
pipe.enable_model_cpu_offload()
try:
    pipe.vae.enable_tiling()
except Exception:
    pass
print("model loaded", round(time.time() - t0), "s", flush=True)
for i, p in enumerate(JOB["prompts"], 1):
    out = f"/kaggle/working/clip{i}.mp4"
    g = torch.Generator(device="cpu").manual_seed(1000 + i)
    with sdpa_kernel([SDPBackend.FLASH_ATTENTION, SDPBackend.EFFICIENT_ATTENTION]):
      frames = pipe(prompt=p + ", " + JOB["style"], negative_prompt=JOB["negative"], width=480, height=832,
                    num_frames=JOB.get("frames", 49), num_inference_steps=JOB.get("steps", 20), guidance_scale=5.0, generator=g).frames[0]
    import numpy as np
    m = float(np.nan_to_num(np.asarray(frames[len(frames) // 2], dtype="float32")).mean())
    print("clip", i, "mid-frame brightness", round(m, 3), flush=True)
    export_to_video(frames, out, fps=16)
    print("clip", i, "done", round(time.time() - t0), "s", flush=True)
'''


def cmd_kernel(out_dir, user, shape='NvidiaTeslaT4'):
    j = current_job()
    payload = {k: j[k] for k in ('prompts', 'style', 'negative')}
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, 'clips.py'), 'w') as f:
        f.write(KERNEL % {'job': json.dumps(payload)})
    save(os.path.join(out_dir, 'kernel-metadata.json'), {
        'id': f'{user}/desert-daily-clips', 'title': 'desert-daily-clips', 'code_file': 'clips.py',
        'language': 'python', 'kernel_type': 'script', 'is_private': True,
        'enable_gpu': True, 'enable_internet': True, **({'machine_shape': shape} if shape else {}),
        'dataset_sources': [], 'competition_sources': [], 'kernel_sources': []})
    print('kernel written:', out_dir)


def cmd_dummy(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    cols = ['0x6b8e4e', '0xc9a46b', '0x4f7ea8', '0x8a5a3b', '0xd9b97a', '0x7a4b8e', '0x3b8a7a']
    n = len(current_job()['prompts'])
    for i, c in enumerate((cols * 2)[:n], 1):
        run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'color=c={c}:s=480x832:r=16:d=5.06',
             '-vf', "drawbox=x='mod(t*90,480)':y=300:w=60:h=60:color=white@0.8:t=fill", '-pix_fmt', 'yuv420p',
             os.path.join(out_dir, f'clip{i}.mp4')])


def cmd_check(clip_dir):
    want = range(1, len(current_job()['prompts']) + 1)
    miss = [n for n in want if not os.path.exists(os.path.join(clip_dir, f'clip{n}.mp4'))
            or not os.path.getsize(os.path.join(clip_dir, f'clip{n}.mp4'))]
    if miss:
        sys.exit(f'clips missing in {clip_dir}')
    print('all clips present')


# ------------------------------------------------------------------ build
def kokoro_paths():
    for d in [os.environ.get('KOKORO_DIR', ''), '/opt/kokoro', os.path.expanduser('~/.cache/kokoro')]:
        if d and all(os.path.exists(os.path.join(d, n)) for n in KOKORO_URLS):
            return [os.path.join(d, n) for n in KOKORO_URLS]
    d = os.path.expanduser('~/.cache/kokoro'); os.makedirs(d, exist_ok=True)
    for n, u in KOKORO_URLS.items():
        run(['curl', '-sSfL', '--retry', '3', '-o', os.path.join(d, n), u])
    return [os.path.join(d, n) for n in KOKORO_URLS]


def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'csv=p=0', p]).strip())


def esc(t):
    return t.replace('\\', '\\\\').replace("'", "’").replace(':', '\\:').replace('%', '\\%')


def cmd_build(clip_dir, out):
    import soundfile as sf
    from kokoro_onnx import Kokoro
    j = current_job()
    tmp = os.path.join(WORK, 'build'); os.makedirs(tmp, exist_ok=True)
    k = Kokoro(*kokoro_paths())
    cta = (j.get('cta') or '').strip()   # spoken "Subscribe for ..." after the last line; without it only the button (docs/CTA.md)
    if cta:
        j = dict(j, lines=j['lines'][:-1] + [j['lines'][-1] + ' ' + cta])
    lines = []
    for i, t in enumerate(j['lines']):
        a, sr = k.create(t.replace('*', ''), voice=j.get('voice', 'am_michael'), speed=j.get('speed', 0.95), lang='en-us')
        p = os.path.join(tmp, f'line{i}.wav'); sf.write(p, a, sr); lines.append((p, len(a) / sr))
    font = next(f for f in FONT_CANDIDATES if os.path.exists(f))
    # one clip per line; segment = line + breathing room (min 4.2 s); clip is slowed/trimmed to fit
    fast = j.get('format') in ('v2', 'v3')
    segs, t = [], 0.0
    for i, (p, d) in enumerate(lines):
        if fast:   # v2: tight pace, no pause at the end so the Short loops into its first line
            seg = max(2.4, d + 0.3)
        else:
            seg = max(4.2, d + 0.75) + (1.2 if i == len(lines) - 1 else 0)
        segs.append((t, seg)); t += seg
    total = t
    v3 = j.get('format') == 'v3'
    lead = 0.05 if v3 else 0.3   # v3: first word on the very first frame
    inputs, vf, cuts = [], [], []
    for i in range(len(lines)):
        c = os.path.join(clip_dir, f'clip{i + 1}.mp4'); cd = dur(c); seg = segs[i][1]
        f = seg / cd if seg > cd else 1.0
        inputs += ['-i', c]
        base = (f'[{i}:v]setpts={f:.4f}*PTS,fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,'
                f'crop={W}:{H},setsar=1,trim=duration={seg:.3f},setpts=PTS-STARTPTS')
        if v3 and seg >= 2.6:   # v3: punch-in cut halfway, so a new "shot" every ~1.5 s
            h = seg / 2
            vf.append(f'{base},split[p{i}a][p{i}b];[p{i}a]trim=0:{h:.3f},setpts=PTS-STARTPTS[q{i}a];'
                      f'[p{i}b]trim={h:.3f}:{seg:.3f},setpts=PTS-STARTPTS,scale={int(W * 1.18)}:{int(H * 1.18)},'
                      f'crop={W}:{H},setsar=1[q{i}b];[q{i}a][q{i}b]concat=n=2:v=1:a=0[v{i}]')
            cuts.append(segs[i][0] + h)
        else:
            vf.append(base + f'[v{i}]')
        if i:
            cuts.append(segs[i][0])
    n = len(lines)
    vf.append(''.join(f'[v{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=0[vc]')
    # news-desk look (desert_daily/newslook.py): always-on frame + a headline band for each on-screen text
    import newslook
    fr = os.path.join(tmp, 'sframe.png')
    if v3:   # v3: clean picture, no FARM REPORT frame
        from PIL import Image; Image.new('RGBA', (W, H), (0, 0, 0, 0)).save(fr)
    else:
        newslook.short_frame(fr, W, H)
    ov, last, extra, caps = [], 'vc', ['-i', fr], []
    ov.append(f'[{last}][{n}:v]overlay[o0]'); last = 'o0'
    for m, (idx, txt) in enumerate(sorted(j.get('texts', {}).items(), key=lambda kv: int(kv[0]))):
        s, seg = segs[int(idx)]
        hp = os.path.join(tmp, f'shead{m}.png')
        (newslook.short_hook if v3 else newslook.short_headline)(txt, hp, W, H)
        extra += ['-loop', '1', '-t', f'{total:.2f}', '-i', hp]
        a0, a1 = (0.0, s + seg) if v3 and s == 0 else (s + 0.2, s + seg)   # v3 hook is on screen from frame 0
        fin = '' if a0 == 0 else f'fade=t=in:st={a0:.2f}:d=0.3:alpha=1,'
        ov.append(f"[{n + 1 + m}:v]format=rgba,{fin}"
                  f"fade=t=out:st={a1 - 0.3:.2f}:d=0.3:alpha=1[h{m}];[{last}][h{m}]overlay=eof_action=pass[o{m + 1}]")
        last = f'o{m + 1}'
    if fast:   # word-chunk captions, 2-3 words at a time, timed across each spoken line
        ci = n + 1 + len(j.get('texts', {}))
        for i, (p, d) in enumerate(lines):
            ws = j['lines'][i].split(); chunks = []
            while ws:
                take = 3 if len(ws) > 4 else len(ws) if len(ws) <= 3 else 2
                chunks.append(' '.join(ws[:take])); ws = ws[take:]
            t0 = segs[i][0] + lead; nw = sum(len(c.split()) for c in chunks)
            for c in chunks:
                cl = d * len(c.split()) / nw
                cp = os.path.join(tmp, f'cap{i}_{len(caps)}.png'); newslook.short_caption(c, cp, W, H)
                caps.append((cp, t0, t0 + cl)); t0 += cl
        for m, (cp, a0, a1) in enumerate(caps):
            extra += ['-loop', '1', '-t', f'{total:.2f}', '-i', cp]
            ov_c = f"[{last}][{ci + m}:v]overlay=enable='between(t,{a0:.2f},{a1:.2f})':eof_action=pass[c{m}]"
            ov.append(ov_c); last = f'c{m}'
    vf.append(';'.join(ov) + f';[{last}]format=yuv420p[v]')
    inputs += extra
    na = n + 1 + len(j.get('texts', {})) + len(caps)   # first voice input
    ai = []
    for i, (p, d) in enumerate(lines):
        inputs += ['-i', p]; ms = int((segs[i][0] + lead) * 1000)
        ai.append(f'[{na + i}:a]aresample=44100,adelay={ms}|{ms}[l{i}]')
    if v3 and cuts:
        for m, c in enumerate(cuts):
            ms = max(0, int((c - 0.12) * 1000))
            ai.append(f"anoisesrc=color=pink:amplitude=0.5:duration=0.32:sample_rate=44100,highpass=f=700,lowpass=f=5000,"
                      f"afade=t=in:d=0.16,afade=t=out:st=0.16:d=0.16,volume=0.10,adelay={ms}|{ms}[w{m}]")
        ai.append(''.join(f'[l{i}]' for i in range(n)) + ''.join(f'[w{m}]' for m in range(len(cuts)))
                  + f'amix=inputs={n + len(cuts)}:normalize=0,apad[vo]')
    else:
        ai.append(''.join(f'[l{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,apad[vo]')
    mus = short_music(j, total, tmp) if fast else None
    if mus:   # v2: light music bed, ~18-20 dB under the voice, ducked further while the voice speaks
        inputs += ['-i', mus]; mi = na + n
        save(os.path.join(WORK, 'job.json'), dict(current_job(), music_credit=j['music_credit']))   # for `ready`
        ai.append('[vo]asplit=2[vo1][key]')
        ai.append(f'[{mi}:a]aresample=44100,aformat=channel_layouts=stereo,highpass=f=60,loudnorm=I=-16:TP=-2,'
                  f'volume=0.13,afade=t=in:d=0.3,afade=t=out:st={total - 1.0:.2f}:d=1.0[m0]')
        ai.append('[m0][key]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350:makeup=1[mus]')
        ai.append('[vo1][mus]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,'
                  'aformat=channel_layouts=stereo[a]')
        run(['ffmpeg', '-nostdin', '-y', '-v', 'error'] + inputs +
            ['-filter_complex', ';'.join(vf + ai), '-map', '[v]', '-map', '[a]', '-t', f'{total:.2f}',
             '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100',
             '-movflags', '+faststart', out])
        print(f'built {out} ({total:.1f}s, music)')
        return
    ai.append(f"anoisesrc=color=brown:amplitude=0.6:duration={total:.2f}:sample_rate=44100,lowpass=f=500,highpass=f=60,"
              f"volume='0.07+0.03*sin(2*PI*t/6)':eval=frame,afade=t=in:d=1.2,afade=t=out:st={total - 1.2:.2f}:d=1.2[wind]")
    ai.append('[vo][wind]amix=inputs=2:duration=shortest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,'
              'aformat=channel_layouts=stereo[a]')
    run(['ffmpeg', '-nostdin', '-y', '-v', 'error'] + inputs +
        ['-filter_complex', ';'.join(vf + ai), '-map', '[v]', '-map', '[a]', '-t', f'{total:.2f}',
         '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100',
         '-movflags', '+faststart', out])
    print(f'built {out} ({total:.1f}s)')


SHORT_TRACKS = ['Inspired', 'Wholesome', 'Ascending the Vale', 'Clean Soul', 'Floating Cities']
STORY_TRACKS = ['Investigations', 'Ascending the Vale', 'Inspired']   # v3: curious, light, under the voice
KM_URL = 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/'
KM_CREDIT = ('"{t}" Kevin MacLeod (incompetech.com)\n'
             'Licensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/')


def short_music(j, seconds, tmp):
    """One Kevin MacLeod track (CC BY 4.0) for a Short; credit saved in the job. None if it can't be fetched."""
    import urllib.parse, urllib.request
    tracks = j.get('music_tracks') or (STORY_TRACKS if j.get('format') == 'v3' else SHORT_TRACKS)
    k0 = 0 if j.get('format') == 'v3' else sum(map(ord, j['id'])) % len(tracks)
    cache = os.path.join(WORK, 'music'); os.makedirs(cache, exist_ok=True)
    for t in tracks[k0:] + tracks[:k0]:
        f = os.path.join(cache, t.replace(' ', '_') + '.mp3')
        try:
            if not os.path.exists(f):
                urllib.request.urlretrieve(KM_URL + urllib.parse.quote(t) + '.mp3', f)
            if dur(f) < seconds:
                raise ValueError('track too short')
        except Exception as e:  # noqa: BLE001
            print(f'music download failed for {t}: {e}', flush=True)
            continue
        j['music_credit'] = KM_CREDIT.format(t=t)
        print('music:', t, flush=True)
        return f
    print('no music track available (wind bed instead)', flush=True)
    return None


def cmd_cta(out):
    """Subscribe button on the last seconds. A problem here must never cost the day's video."""
    tmp = os.path.join(WORK, 'with_button.mp4')
    try:
        run([sys.executable, os.path.join(ROOT, 'studio_agent', 'cta.py'), out, tmp, '--kind', 'subscribe',
             '--at', f'{max(0, dur(out) - 3.2):.2f}', '--y', '0.665'])   # just under the captions
        os.replace(tmp, out)
        print('Subscribe button added')
    except (subprocess.CalledProcessError, OSError) as e:
        print(f'::warning::Subscribe button not added: {e}')


# ------------------------------------------------------------------ ready / done
def publish_time(date):
    """8 PM PKT that day; if the run finished later than that, 30 minutes from now (YouTube needs a future time)."""
    import datetime as dt
    want = dt.datetime.fromisoformat(f'{date}T15:00:00+00:00')
    soon = dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=30)
    return max(want, soon).strftime('%Y-%m-%dT%H:%M:%SZ')


def cmd_ready(video, date, clip_dir=None):
    import shutil
    j = current_job()
    folder = os.path.join(ROOT, 'ready', f'desert-{j["id"]}')
    os.makedirs(folder, exist_ok=True)
    shutil.copy(video, os.path.join(folder, 'video.mp4'))
    if clip_dir:
        cmd_cover(clip_dir, os.path.join(folder, 'thumbnail.jpg'))
    save(os.path.join(folder, 'info.json'), {
        'channel': 'desertcropsworld', 'title': j['title'],
        'description': j['description'] + ('\n\nMusic:\n' + j['music_credit'] if j.get('music_credit') else ''),
        'tags': j['tags'], 'ai_disclosure': True, 'cta': j.get('cta') or 'button only',
        'publish_at': publish_time(date)})          # 8 PM Pakistan time; stays private until then
    print(f'ready/desert-{j["id"]}')


def cmd_cover(clip_dir, out):
    """News-desk 9:16 cover (desert_daily/newslook.py) from a clean clip frame (no on-screen text)."""
    import newslook
    j = current_job()
    n = j.get('cover_clip', 5)
    still = os.path.join(WORK, 'cover.jpg')
    run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-ss', '2', '-i', os.path.join(clip_dir, f'clip{n}.mp4'),
         '-frames:v', '1', '-q:v', '2', still])
    newslook.short_cover(still, j.get('cover_text', j['title']), out)


def cmd_done(date='', video_url=''):
    j = current_job(); st = state()
    if j['id'] not in st['done']:
        st['done'].append(j['id'])
    st['log'].append({'date': date, 'id': j['id'], 'title': j['title'], 'video': video_url})
    save(os.path.join(HERE, 'state.json'), st)
    print('marked done:', j['id'])


if __name__ == '__main__':
    a = sys.argv[1:]
    {'next': lambda: cmd_next(), 'kernel': lambda: cmd_kernel(a[1], a[2], *(a[3:4])), 'dummy-clips': lambda: cmd_dummy(a[1]),
     'build': lambda: (cmd_build(a[1], a[2]), cmd_cta(a[2])), 'ready': lambda: cmd_ready(a[1], a[2], *(a[3:4])), 'cover': lambda: cmd_cover(a[1], a[2]),
     'done': lambda: cmd_done(*(a[1:3])), 'check': lambda: cmd_check(a[1])}[a[0]]()
