"""Stops look-alike videos before upload (risk check, 28 Dec 2026). YouTube judges the whole channel: videos that look
template-made can cost it the monetization. Runs inside upload_ready.py and preflight.py for every YouTube folder.

info.json needs:  "variety": {"structure": "...", "ending": "...", "look": "...", "music": "..."}
  structure  how the story is built, one of STRUCTURES. Say what the script really does, not what passes.
  ending     how the last line ends, one of ENDINGS
  look       the setting and camera of THIS video in a few words ("one coin pile growing on a kitchen table, slow push in")
  music      style + seed / key + speed of the track ("lofi seed 4711", "synth A minor 118 BPM"), or "none". Not one of the last 5

  python studio_agent/variety.py <channel>      # what the last videos used, so you can plan something else
"""
import glob, json, os, re, sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHANNELS = ('explainerwithmr', 'scalescope', 'neonpulse2d')
STRUCTURES = {'ladder': 'steps, levels or a countdown: one, two, three',
              'one question': 'one question, clues, one answer',
              'versus': 'two or more sides, one winner',
              'before after': 'the same thing before and after one change',
              'myth fix': 'a wrong belief, the proof, what to do instead',
              'fix first': 'the useful answer first, then why it works',
              'journey': 'one trip or one life, moment by moment',
              'viewer test': 'the viewer tries or guesses something, then the result',
              'one growing picture': 'a single picture that keeps growing or zooming',
              'pattern trap': 'the same step again and again until the pattern breaks',
              'story': 'one real event told from start to end'}
ENDINGS = {'a or b': 'asks the viewer to pick a side', 'question': 'an open question', 'fact': 'the last fact or twist',
           'loop': 'runs back into the first line', 'action': 'something the viewer can do', 'subscribe line': 'only our spoken line'}
# Two covers count as the same template at SAME or more AND a colour difference under COLOUR.
# Measured 28 Dec 2026: ScaleScope news-bar covers 0.60-0.89 / 6-28, new explainerwithmr covers mostly under 0.5 / over 35.
SAME, COLOUR = 0.60, 35


def base(channel):
    return str(channel or '').split('_')[0]


def when(info):
    try:
        t = datetime.fromisoformat(str(info.get('publish_at')).replace('Z', '+00:00'))
        return t if t.tzinfo else t.replace(tzinfo=timezone.utc)
    except ValueError:
        return None


def earlier(folder, info, last=5):
    """[(folder, info)] of the channel's videos that publish before this one, newest first."""
    now, rows = when(info) or datetime.max.replace(tzinfo=timezone.utc), []
    for p in glob.glob(os.path.join(ROOT, 'ready', '*', 'info.json')):
        d = os.path.dirname(p)
        if os.path.abspath(d) == os.path.abspath(folder):
            continue
        try:
            i = json.load(open(p, encoding='utf-8'))
        except ValueError:
            continue
        if base(i.get('channel')) == base(info.get('channel')) and when(i) and when(i) <= now \
                and i.get('title') != info.get('title') and not i.get('stopped'):
            rows.append((when(i), d, i))
    rows.sort(key=lambda r: (r[0], r[1]), reverse=True)
    return [(d, i) for _, d, i in rows[:last]]


def story_problems(info, before):
    v = info.get('variety')
    need = f'"variety": {{"structure": one of {list(STRUCTURES)}, "ending": one of {list(ENDINGS)}, "look": "<this video\'s setting and camera>", "music": "<style + seed or key and speed>"}}'
    if not isinstance(v, dict):
        return [f'info.json needs {need} (studio_agent/variety.py)']
    out, st, en, look = [], v.get('structure'), v.get('ending'), str(v.get('look') or '').strip()
    if st not in STRUCTURES or en not in ENDINGS or len(look.split()) < 4:
        return [f'"variety" is not filled in: {need}']
    old = [i['variety'] for _, i in before if isinstance(i.get('variety'), dict)]
    if old and old[0].get('structure') == st:
        out.append(f'the last video was also built as "{st}": tell this one another way')
    elif sum(o.get('structure') == st for o in old[:4]) >= 2:
        out.append(f'"{st}" was used in 2 of the last 4 videos: tell this one another way')
    if en == 'a or b' and any(o.get('ending') == 'a or b' for o in old[:2]):
        out.append('one of the last 2 videos also ended on "A or B?": at most 1 of 3, end this one another way')
    if look.lower() in [str(o.get('look', '')).strip().lower() for o in old]:
        out.append('the same "look" as a recent video: change the setting, background or camera')
    tune = lambda x: ' '.join(re.findall(r'[a-z0-9#.]+', str(x.get('music') or '').lower()))
    if not tune(v):
        out.append('"variety" needs "music": style + seed (or key and speed) of this video\'s track, or "none"')
    elif tune(v) != 'none' and tune(v) in [tune(o) for o in old]:
        out.append(f'the music "{v["music"]}" was used in one of the last 5 videos: make a new track (another seed, key or speed)')
    return out


def length_problems(seconds, recent):
    """recent: lengths (s) of the last Shorts. Within 1 s counts as the same: 25, 25, 26, 26 looks like a template too (31 Dec 2026)."""
    same = sum(abs(round(seconds) - round(r)) <= 1 for r in recent[:5])
    return [f'{same} of the last 5 Shorts are {round(seconds)} s long too (within 1 s): make the story longer or shorter, never pad it'] if same >= 3 else []


def recent_lengths(channel):
    p, out = os.path.join(ROOT, 'research', 'stats', f'{base(channel)}.md'), []
    for line in open(p, encoding='utf-8') if os.path.exists(p) else ():
        m = re.search(r'youtu\.be/\S+\) \| (\d+):(\d\d) \|', line)
        if m and int(m[1]) < 3:
            out.append(int(m[1]) * 60 + int(m[2]))
    return out


def cover_likeness(a, b):
    """(same shapes and light 0..1, average colour difference 0..255) of two cover files."""
    from PIL import Image
    def flat(path, mode, size):
        im = Image.open(path).convert(mode).resize(size)
        return [float(x) for x in im.tobytes()]
    def norm(v):
        m = sum(v) / len(v)
        s = (sum((x - m) ** 2 for x in v) / len(v)) ** .5 + 1e-6
        return [(x - m) / s for x in v]
    g, h = norm(flat(a, 'L', (24, 40))), norm(flat(b, 'L', (24, 40)))
    c, d = flat(a, 'RGB', (12, 20)), flat(b, 'RGB', (12, 20))
    return sum(x * y for x, y in zip(g, h)) / len(g), sum(abs(x - y) for x, y in zip(c, d)) / len(c)


def cover_problems(folder, before):
    mine = os.path.join(folder, 'thumbnail.jpg')
    if not os.path.exists(mine):
        return []
    try:
        import PIL  # noqa: F401
    except ImportError:      # the upload job has no Pillow; preflight in the chat does this part
        print('note: cover not compared (Pillow is not installed)')
        return []
    alike = []
    for d, i in before:
        t = os.path.join(d, 'thumbnail.jpg')
        if os.path.exists(t):
            same, colour = cover_likeness(mine, t)
            if same >= SAME and colour < COLOUR:
                alike.append(f'{os.path.basename(d)} ({same:.0%})')
    return ['the cover looks like the same template as ' + ', '.join(alike)
            + ': change the background, the camera and where the text sits'] if alike else []


def problems(folder, info, seconds=None):
    """Blocking problems for one YouTube folder (empty = OK). Not for thumbnail / comment / watermark folders."""
    if base(info.get('channel')) not in CHANNELS or not info.get('title') or info.get('video_id') \
            or info.get('comments') or info.get('watermark'):
        return []
    before = earlier(folder, info)
    out = story_problems(info, before) + cover_problems(folder, before)
    if seconds and seconds < 180:
        out += length_problems(seconds, recent_lengths(info['channel']))
    return out


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    for d, i in earlier('', {'channel': sys.argv[1]}):
        print(str(when(i))[:10], '|', i.get('title'), '|', i.get('variety', 'not written down'))
    print('last Short lengths (s):', recent_lengths(sys.argv[1])[:5])
    print('lengths blocked for the next Short (s):', [n for n in range(15, 61) if length_problems(n, recent_lengths(sys.argv[1]))])
