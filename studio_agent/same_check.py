"""Measures the finished video itself, so a look-alike never gets online (owner, 2 Jan 2027: videos must not have to be hidden afterwards).

variety.py reads what the chat wrote down. This file listens and looks: it compares the finished mp4 with the channel's last 8 videos.
  music    the same track under two videos, also when a voice is on top. Measured on 48 of our Shorts: the same tune gave 30 to 47
           (voice videos) or a likeness of 0.29 to 0.59 (music only), other tunes usually about 9 and under 0.25.
  picture  the same layout: what stays on screen in both videos. 0.62 or more with close colours found our known template pairs.
It cannot hear the same chord pattern in another key, or see the same idea drawn in another way: that stays the job of people and chats.

  python studio_agent/same_check.py ready/<folder>
"""
import json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RATE, N, SECONDS = 8000, 2 ** 20, 60
VOICE, SILENT, PICTURE, COLOUR = 30, 0.25, 0.62, 30
EXTRA_BRANCH = 'neon-videos'      # the NeonPulse2D chat keeps its finished mp4s there


def _raw(cmd):
    return subprocess.run(cmd, capture_output=True, timeout=90).stdout


def sound(path):
    """The track as a flat ("whitened") spectrum, ready to compare. None = no usable sound."""
    import numpy as np
    x = np.frombuffer(_raw(['ffmpeg', '-v', 'error', '-i', path, '-t', str(SECONDS), '-vn', '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-']), np.int16).astype(np.float32)
    if len(x) < 5 * RATE or x.std() < 5:
        return None
    X = np.fft.rfft(x, N)
    m = np.concatenate([[0], np.cumsum(np.abs(X))])
    i = np.arange(len(X)); a, b = np.maximum(i - 1000, 0), np.minimum(i + 1001, len(X))
    smooth = (m[b] - m[a]) / 2001
    X = X / (smooth + 1e-3 * smooth.max())
    f = np.fft.rfftfreq(N, 1 / RATE)
    X[(f < 60) | (f > 3800)] = 0
    return X / np.sqrt((np.abs(X) ** 2).sum() * 2)


def sound_likeness(a, b):
    """(how far the best match stands out, likeness 0..1)"""
    import numpy as np
    c = np.abs(np.fft.irfft(a * np.conj(b), N)) * N
    return float(c.max() / np.sqrt((c ** 2).mean())), float(c.max())


def picture(path, seconds):
    """What stays on screen: 6 small frames spread over the video (jumping to each one is fast, decoding everything is not)."""
    import numpy as np
    data = b''.join(_raw(['ffmpeg', '-v', 'error', '-ss', f'{seconds * k / 8 + seconds / 16:.2f}', '-i', path, '-vf', 'scale=36:64', '-frames:v', '1',
                          '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']) for k in range(1, 7))
    v = np.frombuffer(data, np.uint8).astype(float)[:len(data) // 6912 * 6912].reshape(-1, 64, 36, 3)
    if len(v) < 4:
        return None
    g = v.mean(3)
    e = np.abs(np.diff(g, axis=1))[:, :, :-1] + np.abs(np.diff(g, axis=2))[:, :-1, :]
    z = lambda t: ((t - t.mean()) / (t.std() + 1e-6)).ravel()
    mid = np.median(v, 0)
    return z(mid.mean(2)), z(np.median(e, 0)), mid


def picture_likeness(a, b):
    import numpy as np
    return float(a[0] @ b[0] / len(a[0]) / 2 + a[1] @ b[1] / len(a[1]) / 2), float(np.abs(a[2] - b[2]).mean())


def length(path):
    try:
        return float(_raw(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))
    except ValueError:
        return 0.0


def _video(folder, tmp):
    """The mp4 of an earlier video: in its folder, or on the extra branch. None = not kept."""
    p = os.path.join(folder, 'video.mp4')
    if os.path.exists(p):
        return p
    name = os.path.basename(folder)
    if not name.startswith('neonpulse2d'):
        return None
    if not os.path.exists(os.path.join(tmp, 'fetched')):
        subprocess.run(['git', '-C', ROOT, 'fetch', '-q', '--depth', '1', 'origin', f'+refs/heads/{EXTRA_BRANCH}:refs/same/{EXTRA_BRANCH}'], capture_output=True, timeout=120)
        open(os.path.join(tmp, 'fetched'), 'w').close()
    data = _raw(['git', '-C', ROOT, 'show', f'refs/same/{EXTRA_BRANCH}:ready/{name}/video.mp4'])
    if len(data) < 10000:
        return None
    p = os.path.join(tmp, name + '.mp4')
    open(p, 'wb').write(data)
    return p


def problems(folder, info, last=8):
    import variety
    mine = os.path.join(folder, 'video.mp4')
    if variety.base(info.get('channel')) not in variety.CHANNELS or info.get('video_id') or not os.path.exists(mine):
        return []
    try:
        import numpy  # noqa: F401
    except ImportError:
        return ['the music and picture check needs numpy: pip install numpy']
    dur, out, done = length(mine), [], 0
    if not dur:
        return []
    quiet = info.get('timeline') == 'no speech'
    my_sound, my_picture = sound(mine), picture(mine, dur) if dur < 180 else None
    with tempfile.TemporaryDirectory() as tmp:
        for d, i in variety.earlier(folder, info, last):
            p = _video(d, tmp)
            d2 = length(p) if p else 0
            if not d2:
                continue
            done += 1
            name = f'"{i.get("title")}"'
            other = sound(p) if my_sound is not None else None
            if other is not None:
                stands, same = sound_likeness(my_sound, other)
                if same >= SILENT if quiet or i.get('timeline') == 'no speech' else stands >= VOICE:
                    out.append(f'the same music as {name} (measured {stands:.0f}, likeness {same:.2f}): make a new track with another seed and style')
            if my_picture and d2 < 180:
                q = picture(p, d2)
                if q:
                    same, colour = picture_likeness(my_picture, q)
                    if same >= PICTURE and colour < COLOUR:
                        out.append(f'the same screen layout as {name} ({same:.0%}): change the background, the camera and where the words sit')
    print(f'music and pictures compared with {done} earlier video(s)')
    return out


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    f = sys.argv[1].rstrip('/')
    bad = problems(f, json.load(open(os.path.join(f, 'info.json'), encoding='utf-8')))
    print('\n'.join(bad) or 'OK')
    sys.exit(bool(bad))
