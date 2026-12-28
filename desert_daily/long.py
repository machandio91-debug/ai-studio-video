"""Desert Crops World: a long (8-10 min) video every few days, fully free.

  python desert_daily/long.py due YYYY-MM-DD           -> prints "yes" if a long video is due that day (start_date + every_days)
  python desert_daily/long.py next                     -> writes work/long.json (first long job not done), prints its id
  python desert_daily/long.py kernel work/lkernel <user> [shape]  -> Kaggle GPU script: Wan clips + Wan stills for every line
  python desert_daily/long.py dummy-shots work/shots   -> test shots (no GPU)
  python desert_daily/long.py build work/shots work/long.mp4      -> Kokoro voice + Ken Burns + chapters + music
  python desert_daily/long.py ready work/long.mp4 YYYY-MM-DD      -> ready/desert-<id>/ (video, info, thumbnail), publish 10 PM PKT
  python desert_daily/long.py done [date] [url]        -> marks it done in state.json
"""
import datetime as dt, json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import daily  # noqa: E402  (shared helpers: kokoro_paths, dur, esc, FONT_CANDIDATES, load/save)

HERE, ROOT, WORK = daily.HERE, daily.ROOT, daily.WORK
W, H, FPS = 1920, 1080, 30


def run(cmd):
    subprocess.run(cmd, check=True)


def jobs():
    return daily.load(os.path.join(HERE, 'long_jobs.json'))


def shots(job):
    """flat list of (section_index, text, prompt, kind)"""
    out = []
    for si, sec in enumerate(job['sections']):
        for text, prompt, kind in sec['lines']:
            out.append((si, text, prompt, kind))
    return out


def current():
    j = daily.load(os.path.join(WORK, 'long.json'))
    if not j:
        sys.exit('no work/long.json: run "next" first')
    return j


# ------------------------------------------------------------------ due / next
def cmd_due(date):
    lj = jobs()
    d0 = dt.date.fromisoformat(lj['start_date']); d = dt.date.fromisoformat(date)
    waiting = [j for j in lj['jobs'] if j['id'] not in daily.state().get('long_done', [])]
    if not waiting:
        print('no'); print('LONG QUEUE EMPTY: add long jobs to desert_daily/long_jobs.json', file=sys.stderr); return
    print('yes' if d >= d0 and (d - d0).days % lj['every_days'] == 0 else 'no')


def cmd_next():
    lj, st = jobs(), daily.state()
    done = st.get('long_done', [])
    for j in lj['jobs']:
        if j['id'] not in done:
            j = dict(j, style=lj['style'], negative=lj['negative'])
            daily.save(os.path.join(WORK, 'long.json'), j)
            print(j['id'])
            return
    sys.exit('LONG QUEUE EMPTY: add new long jobs to desert_daily/long_jobs.json')


# ------------------------------------------------------------------ kaggle
KERNEL = r'''
import json, os, subprocess, time
subprocess.run("pip install -q -U diffusers transformers accelerate ftfy imageio imageio-ffmpeg", shell=True, check=True)
import numpy as np, torch
from PIL import Image
from torch.nn.attention import sdpa_kernel, SDPBackend
from diffusers import AutoencoderKLWan, WanPipeline
from diffusers.utils import export_to_video
JOB = json.loads(%(job)r)
MODEL = "Wan-AI/Wan2.1-T2V-1.3B-Diffusers"
t0 = time.time()
vae = AutoencoderKLWan.from_pretrained(MODEL, subfolder="vae", torch_dtype=torch.float32)
dtype = torch.bfloat16 if torch.cuda.get_device_capability()[0] >= 8 else torch.float16   # T4: fp16 (bf16 -> 48 GB OOM)
print("gpu", torch.cuda.get_device_name(0), "dtype", dtype, flush=True)
pipe = WanPipeline.from_pretrained(MODEL, vae=vae, torch_dtype=dtype)
pipe.enable_model_cpu_offload()
try:
    pipe.vae.enable_tiling()
except Exception:
    pass
print("model loaded", round(time.time() - t0), "s", flush=True)
order = sorted(range(len(JOB["shots"])), key=lambda n: JOB["shots"][n][1] != "img")   # stills first (fast), clips after
for n in order:
    prompt, kind = JOB["shots"][n]
    g = torch.Generator(device="cpu").manual_seed(2000 + n)
    full = prompt + ", " + JOB["style"]
    with sdpa_kernel([SDPBackend.FLASH_ATTENTION, SDPBackend.EFFICIENT_ATTENTION]):
        if kind == "img":
            fr = pipe(prompt=full, negative_prompt=JOB["negative"], width=1280, height=720, num_frames=1,
                      num_inference_steps=25, guidance_scale=5.0, generator=g, output_type="np").frames[0][0]
            Image.fromarray((np.clip(np.nan_to_num(fr), 0, 1) * 255).astype("uint8")).save(f"/kaggle/working/shot{n:03d}.png")
        else:
            frames = pipe(prompt=full, negative_prompt=JOB["negative"], width=832, height=480, num_frames=49,
                          num_inference_steps=20, guidance_scale=5.0, generator=g).frames[0]
            export_to_video(frames, f"/kaggle/working/shot{n:03d}.mp4", fps=16)
    print("shot", n, kind, "done", round(time.time() - t0), "s", flush=True)
'''


def cmd_kernel(out_dir, user, shape='NvidiaTeslaT4'):
    j = current()
    payload = {'shots': [[p, k] for _, _, p, k in shots(j)], 'style': j['style'], 'negative': j['negative']}
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, 'shots.py'), 'w') as f:
        f.write(KERNEL % {'job': json.dumps(payload)})
    daily.save(os.path.join(out_dir, 'kernel-metadata.json'), {
        'id': f'{user}/desert-long-shots', 'title': 'desert-long-shots', 'code_file': 'shots.py',
        'language': 'python', 'kernel_type': 'script', 'is_private': True,
        'enable_gpu': True, 'enable_internet': True, **({'machine_shape': shape} if shape else {}),
        'dataset_sources': [], 'competition_sources': [], 'kernel_sources': []})
    print('kernel written:', out_dir)


def cmd_dummy(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    cols = ['0x6b8e4e', '0xc9a46b', '0x4f7ea8', '0x8a5a3b', '0xd9b97a']
    for n, (_, _, _, kind) in enumerate(shots(current())):
        c = cols[n % len(cols)]
        if kind == 'img':
            run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'color=c={c}:s=1280x720',
                 '-vf', f"drawbox=x={(n * 97) % 1100}:y=300:w=120:h=120:color=white@0.8:t=fill", '-frames:v', '1',
                 os.path.join(out_dir, f'shot{n:03d}.png')])
        else:
            run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'lavfi', '-i', f'color=c={c}:s=832x480:r=16:d=3.06',
                 '-vf', "drawbox=x='mod(t*200,832)':y=200:w=60:h=60:color=white@0.8:t=fill", '-pix_fmt', 'yuv420p',
                 os.path.join(out_dir, f'shot{n:03d}.mp4')])


def cmd_check(shot_dir):
    miss = [n for n, (_, _, _, k) in enumerate(shots(current()))
            if not os.path.exists(os.path.join(shot_dir, f'shot{n:03d}.' + ('png' if k == 'img' else 'mp4')))]
    if miss:
        sys.exit(f'missing shots: {miss}')
    print('all shots present')


# ------------------------------------------------------------------ build
def cmd_build(shot_dir, out):
    import soundfile as sf
    from kokoro_onnx import Kokoro
    j = current()
    tmp = os.path.join(WORK, 'lbuild'); os.makedirs(tmp, exist_ok=True)
    k = Kokoro(*daily.kokoro_paths())
    font = next(f for f in daily.FONT_CANDIDATES if os.path.exists(f))
    import newslook
    badge_p, bar_p, lab_p = (os.path.join(tmp, n) for n in ('badge.png', 'tbar.png', 'tlabel.png'))
    newslook.corner_badge(badge_p); lab_w = newslook.ticker_bar(bar_p, lab_p, W, H)
    tick = os.path.join(tmp, 'ticker.txt')
    with open(tick, 'w') as f:
        f.write('   •   '.join(sec['title'] for sec in j['sections']) + '   •   New desert farming reports every day   •   ')
    SPEED = 140                                        # ticker pixels per second, continuous across parts
    parts, total, last_sec = [], 0.0, -1
    for n, (si, text, _, kind) in enumerate(shots(j)):
        a, sr = k.create(text, voice=j.get('voice', 'af_heart')   # Desert's own voice (studio_agent/channels.json), speed=0.95, lang='en-us')
        wav = os.path.join(tmp, f'v{n:03d}.wav'); sf.write(wav, a, sr)
        d = len(a) / sr
        chapter = si != last_sec and si > 0
        lead = 1.6 if chapter else 0.25                 # a breath before a new chapter
        seg = lead + d + 0.65
        last_sec = si
        src = os.path.join(shot_dir, f'shot{n:03d}.' + ('png' if kind == 'img' else 'mp4'))
        frames = int(round(seg * FPS))
        if kind == 'img':
            # slow Ken Burns: alternate zoom in / zoom out, slight drift
            z = "min(1+0.10*on/{f},1.10)".format(f=frames) if n % 2 == 0 else "max(1.10-0.10*on/{f},1.0)".format(f=frames)
            v = (f"scale=2560:1440:flags=lanczos,zoompan=z='{z}':x='iw/2-(iw/zoom/2){'+' if n % 4 < 2 else '-'}on*0.15':"
                 f"y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS}")
            vin = ['-i', src]
        else:
            cd = daily.dur(src); f = min(seg / cd, 1.7) if seg > cd else 1.0
            v = (f"setpts={f:.4f}*PTS,fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,"
                 f"crop={W}:{H},tpad=stop_mode=clone:stop_duration={seg:.3f}")
            vin = ['-i', src]
        v += ",setsar=1"
        extra, ov = [], ''
        v += f",trim=duration={seg:.3f}[base]"
        ov = (f"[base][2:v]overlay=W-w-40:36[b1];[b1][3:v]overlay[b2];"
              f"[b2]drawtext=fontfile={newslook.OSWALD}:textfile={tick}:fontsize=34:fontcolor=white:y=h-50:"
              f"x={lab_w + 20}+w-mod((t+{total:.3f})*{SPEED}\\,text_w+w)[b3];[b3][4:v]overlay[b4]")
        extra = ['-i', badge_p, '-i', bar_p, '-i', lab_p]
        if chapter or n == 0:
            lt = os.path.join(tmp, f'lt{n:03d}.png')
            newslook.lower_third(j['sections'][si]['title'], lt, W, H)
            extra += ['-loop', '1', '-t', f'{seg:.3f}', '-i', lt]
            ov += (f";[5:v]format=rgba,fade=t=in:st=0.3:d=0.4:alpha=1,fade=t=out:st=4.6:d=0.4:alpha=1[lt];"
                   f"[b4][lt]overlay=x='if(lt(t,0.3),-200,-200*max(0,1-(t-0.3)/0.4))':eof_action=pass[b5]")
            last = 'b5'
        else:
            last = 'b4'
        v_final = ov + f";[{last}]format=yuv420p"
        ms = int(lead * 1000)
        part = os.path.join(tmp, f'p{n:03d}.mp4')
        run(['ffmpeg', '-nostdin', '-y', '-v', 'error'] + vin + ['-i', wav] + extra + ['-filter_complex',
             f'[0:v]{v};{v_final}[v];[1:a]aresample=44100,adelay={ms}|{ms},apad,atrim=duration={seg:.3f},'
             f'aformat=channel_layouts=stereo[a]', '-map', '[v]', '-map', '[a]', '-t', f'{seg:.3f}',
             '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-r', str(FPS), '-c:a', 'pcm_s16le', part])
        parts.append(part); total += seg
        print(f'part {n} {kind} {seg:.1f}s', flush=True)
    lst = os.path.join(tmp, 'list.txt')
    with open(lst, 'w') as f:
        f.writelines(f"file '{p}'\n" for p in parts)
    joined = os.path.join(tmp, 'joined.mkv')
    run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', joined])
    music = music_bed(j, total + 2, tmp)
    # music sits under the voice and swells back up in the pauses / chapter cards (sidechain ducking)
    run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', joined, '-i', music, '-filter_complex',
         '[0:a]asplit=2[v][key];'
         f'[1:a]highpass=f=45,volume=0.15,afade=t=out:st={total - 4:.2f}:d=4[m0];'
         '[m0][key]sidechaincompress=threshold=0.015:ratio=8:attack=20:release=500:makeup=1[m];'
         '[v][m]amix=inputs=2:duration=first:normalize=0,'
         'loudnorm=I=-14:TP=-1.5:LRA=11[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy',
         '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart', out])
    print(f'built {out} ({total / 60:.1f} min)')


KM_URL = 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/'
KM_CREDIT = ('"{t}" Kevin MacLeod (incompetech.com)\n'
             'Licensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/')


def music_bed(j, seconds, tmp):
    """Real royalty-free tracks (Kevin MacLeod, CC BY 4.0) chained with crossfades; the credit goes into
    work/long.json so `ready` adds it to the description. Falls back to our own generated music."""
    import urllib.parse, urllib.request
    tracks = j.get('music_tracks') or jobs().get('music_tracks') or []
    seed = sum(map(ord, j['id']))
    tracks = tracks[seed % len(tracks):] + tracks[:seed % len(tracks)] if tracks else []
    cache = os.path.join(WORK, 'music'); os.makedirs(cache, exist_ok=True)
    files, used, got = [], [], 0.0
    for t in tracks * 3:
        f = os.path.join(cache, t.replace(' ', '_') + '.mp3')
        try:
            if not os.path.exists(f):
                urllib.request.urlretrieve(KM_URL + urllib.parse.quote(t) + '.mp3', f)
            d = daily.dur(f)
        except Exception as e:  # noqa: BLE001
            print(f'music download failed for {t}: {e}', flush=True); continue
        files.append(f); got += d - 3
        if t not in used:
            used.append(t)
        if got >= seconds:
            break
    out = os.path.join(tmp, 'music.wav')
    if got < seconds:
        print('no real music: using generated music', flush=True)
        out = os.path.join(tmp, 'music.mp3')
        run([sys.executable, os.path.join(ROOT, 'night_studio', 'make_music.py'), out, '--seconds', f'{seconds:.0f}',
             '--style', j.get('music', 'desert'), '--seed', str(seed % 9 + 1)])
        j.pop('music_credit', None)
    else:
        ins = sum((['-i', f] for f in files), [])
        flt = ''.join(f'[{i}:a]aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2[n{i}];'
                      for i in range(len(files)))
        last = 'n0'
        for i in range(1, len(files)):
            flt += f'[{last}][n{i}]acrossfade=d=3:c1=tri:c2=tri[x{i}];'; last = f'x{i}'
        run(['ffmpeg', '-nostdin', '-y', '-v', 'error'] + ins + ['-filter_complex', flt.rstrip(';'),
             '-map', f'[{last}]', '-t', f'{seconds:.2f}', out] if len(files) > 1 else
            ['ffmpeg', '-nostdin', '-y', '-v', 'error'] + ins + ['-filter_complex', flt.rstrip(';').replace('[n0]', ''),
             '-t', f'{seconds:.2f}', out])
        j['music_credit'] = '\n\n'.join(KM_CREDIT.format(t=t) for t in used)
        print('music:', ', '.join(used), flush=True)
    daily.save(os.path.join(WORK, 'long.json'), j)
    return out


def cmd_thumb(shot_dir, out):
    """News-desk thumbnail (desert_daily/newslook.py): main shot + framed inset + red tag + navy headline band."""
    import newslook
    j = current(); sh = shots(j)
    tmp = os.path.join(WORK, 'thumb'); os.makedirs(tmp, exist_ok=True)

    def still(n, dst):
        kind = sh[n][3]
        src = os.path.join(shot_dir, f'shot{n:03d}.' + ('png' if kind == 'img' else 'mp4'))
        run(['ffmpeg', '-nostdin', '-y', '-v', 'error'] + (['-ss', '1.5'] if kind != 'img' else []) +
            ['-i', src, '-frames:v', '1', '-q:v', '2', dst])
        return dst
    main = j.get('thumb_shot', 0)
    inset = j.get('thumb_inset', len(sh) // 2 if len(sh) // 2 != main else main + 1)
    newslook.thumbnail(still(main, os.path.join(tmp, 'main.jpg')), still(inset, os.path.join(tmp, 'inset.jpg')),
                       j.get('thumb_headline', j['thumb_text']), out)


# ------------------------------------------------------------------ ready / done
def cmd_ready(video, date, shot_dir=None):
    import shutil
    j = current()
    folder = os.path.join(ROOT, 'ready', f'desert-{j["id"]}')
    os.makedirs(folder, exist_ok=True)
    shutil.copy(video, os.path.join(folder, 'video.mp4'))
    if shot_dir:
        cmd_thumb(shot_dir, os.path.join(folder, 'thumbnail.jpg'))
    want = dt.datetime.fromisoformat(f'{date}T17:00:00+00:00')          # 10 PM Pakistan time
    soon = dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=30)
    daily.save(os.path.join(folder, 'info.json'), {
        'channel': 'desertcropsworld', 'title': j['title'],
        'description': j['description'] + ('\n\nMusic:\n' + j['music_credit'] if j.get('music_credit') else ''),
        'tags': j['tags'], 'ai_disclosure': True,
        'publish_at': max(want, soon).strftime('%Y-%m-%dT%H:%M:%SZ')})
    print(f'ready/desert-{j["id"]}')


def cmd_done(date='', url=''):
    j = current(); st = daily.state()
    st.setdefault('long_done', [])
    if j['id'] not in st['long_done']:
        st['long_done'].append(j['id'])
    st.setdefault('long_log', []).append({'day': date, 'id': j['id'], 'title': j['title'], 'video': url})
    daily.save(os.path.join(HERE, 'state.json'), st)
    print('marked done:', j['id'])


if __name__ == '__main__':
    a = sys.argv[1:]
    {'due': lambda: cmd_due(a[1]), 'next': cmd_next, 'kernel': lambda: cmd_kernel(a[1], a[2], *(a[3:4])),
     'dummy-shots': lambda: cmd_dummy(a[1]), 'check': lambda: cmd_check(a[1]),
     'build': lambda: cmd_build(a[1], a[2]), 'thumb': lambda: cmd_thumb(a[1], a[2]),
     'ready': lambda: cmd_ready(a[1], a[2], *(a[3:4])), 'done': lambda: cmd_done(*(a[1:3]))}[a[0]]()
