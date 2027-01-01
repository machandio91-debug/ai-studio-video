"""Search help for every YouTube upload (owner, 31 Dec 2026): exact subtitles, a playlist, search words in the description.

info.json of a YouTube video needs:
  "search":   "<2 to 6 words people really type>"   must be in the first 150 characters of the description and in the tags
  "playlist": "<one name from channels.json \"playlists\" of this channel>"
  "timeline": "<path of the video's timeline.json>"  subtitles_en.srt is made from it
              (or put your own subtitles_en.srt in the folder, or "timeline": "no speech" for a video with music only)

  python studio_agent/seo.py ready/<folder>     # makes subtitles_en.srt and lists what is missing (preflight.py runs this too)
After the upload, upload_ready.py sends the subtitles and adds the video to its playlist. A problem there never stops or repeats an upload.
"""
import json, os, re, sys, textwrap

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRT = 'subtitles_en.srt'
SILENT = 'no speech'
SMALL = {'a', 'an', 'the', 'of', 'in', 'on', 'at', 'to', 'is', 'are', 'do', 'does', 'and', 'or', 'for', 'your', 'you', 'can', 'if',
         'what', 'how', 'why', 'it', 'vs', 'with', 'by'}


def _words(text):
    """The words that matter, without a plural s."""
    out = [w.replace("'s", '') for w in re.findall(r"[a-z0-9']+", text.lower().replace('’', "'"))]
    return [w[:-1] if len(w) > 3 and w.endswith('s') and not w.endswith('ss') else w for w in out if w and w not in SMALL]


def cues(timeline):
    """[(start, end, text)] from our timeline.json: sentence times count from the start of their scene."""
    out = []
    for scene in timeline:
        for s in scene.get('sents', []):
            a, b = scene['start'] + s['start'], scene['start'] + s['end']
            parts = textwrap.wrap(' '.join(s['text'].split()), 84) or []
            total, t = sum(map(len, parts)), a
            for p in parts:
                e = t + (b - a) * len(p) / total
                out.append([t, e, p]); t = e
    for x, y in zip(out, out[1:]):
        x[1] = min(x[1], y[0])          # two lines never overlap
    return [tuple(c) for c in out if c[1] > c[0]]


def _clock(t):
    ms = round(t * 1000)
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def srt(rows):
    return '\n'.join(f'{i}\n{_clock(a)} --> {_clock(b)}\n' + '\n'.join(textwrap.wrap(t, 42)) + '\n' for i, (a, b, t) in enumerate(rows, 1))


def srt_end(text):
    m = re.findall(r'--> (\d+):(\d+):(\d+),(\d+)', text)
    return max(int(h) * 3600 + int(mi) * 60 + int(s) + int(ms) / 1000 for h, mi, s, ms in m) if m else None


def build(folder, info):
    """Write subtitles_en.srt from info["timeline"]. Returns a problem text or None. An own .srt without "timeline" is kept."""
    path, tl = os.path.join(folder, SRT), info.get('timeline')
    if tl == SILENT:
        return None
    if not tl:
        return None if os.path.exists(path) else f'subtitles: info.json needs "timeline": "<path of timeline.json>" (or "{SILENT}")'
    full = os.path.join(ROOT, tl)
    if not os.path.exists(full):
        return None if os.path.exists(path) else f'subtitles: {tl} not found'
    try:
        rows = cues(json.load(open(full, encoding='utf-8')))
    except (ValueError, KeyError, TypeError, AttributeError) as e:
        return f'subtitles: could not read {tl} ({type(e).__name__}: {e})'
    if not rows:
        return f'subtitles: no spoken lines in {tl}'
    with open(path, 'w', encoding='utf-8') as f:
        f.write(srt(rows))
    return None


def problems(info, channel, folder=None, dur=None):
    out = []
    phrase = str(info.get('search') or '').strip()
    if not 2 <= len(phrase.split()) <= 6 or not _words(phrase):
        out.append('info.json needs "search": the 2 to 6 words people type to find this video')
    else:
        want = _words(phrase)
        start = set(_words(info.get('description', '')[:150]))
        missing = [w for w in want if w not in start]
        if missing:
            out.append(f'description: the first 150 characters must say what people search for, missing: {", ".join(missing)}')
        if not any(set(want) <= set(_words(t)) for t in info.get('tags', [])):
            out.append(f'tags: add "{phrase}"')
    lists = channel.get('playlists') or {}
    if lists and info.get('playlist') not in lists:
        out.append('info.json needs "playlist": one of ' + ' | '.join(lists))
    if folder:
        p = build(folder, info)
        path = os.path.join(folder, SRT)
        if p:
            out.append(p)
        elif info.get('timeline') != SILENT:
            end = srt_end(open(path, encoding='utf-8').read())
            if end is None:
                out.append(f'subtitles: {SRT} has no lines with times')
            elif dur and end > dur + 0.5:
                out.append(f'subtitles end at {end:.1f}s but the video is {dur:.1f}s: wrong or old timeline')
    return out


def after_upload(yt, vid, info, channel, folder):
    """Subtitles + playlist for a video that is on YouTube. Safe to run again. Returns how many steps failed."""
    bad = 0
    path = os.path.join(folder, SRT)
    try:
        p = build(folder, info)
        if info.get('timeline') == SILENT:
            print('subtitles: none (video without speech)')
        elif p or not os.path.exists(path):
            print(f'::warning::{p or "no subtitles file"}'); bad += 1
        else:
            print('subtitles:', yt.add_captions(vid, open(path, 'rb').read()))
    except Exception as e:                      # the video is already up: never fail the job, it could be uploaded twice
        print(f'::warning::subtitles not added: {e}'); bad += 1
    name, lists = info.get('playlist'), channel.get('playlists') or {}
    if name:
        try:
            if name not in lists:
                raise ValueError(f'{name!r} is not in channels.json')
            print(f'playlist "{name}":', yt.add_to_playlist(vid, name, lists[name]))
        except Exception as e:
            print(f'::warning::not added to playlist: {e}'); bad += 1
    return bad


if __name__ == '__main__':
    f = sys.argv[1].rstrip('/')
    i = json.load(open(os.path.join(f, 'info.json'), encoding='utf-8'))
    c = json.load(open(os.path.join(HERE, 'channels.json'), encoding='utf-8'))['channels'][i['channel']]
    bad = problems(i, c, f)
    print('\n'.join('- ' + b for b in bad) if bad else 'SEO OK')
    sys.exit(bool(bad))
