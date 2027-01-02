"""
Where do viewers leave? Reads the real retention curve of our own videos (YouTube Analytics API, free)
and writes retention/<channel>.md in the PRIVATE repo studio-private-reports (never in this public one): how much is watched, the seconds where people leave, and the words said there.

  python studio_agent/retention.py [--channel neonpulse2d]

The token needs the scope yt-analytics.readonly (README step 4B). Without it the channel is skipped with a clear line.
YouTube gives no curve for videos with very few views: the report says so, it never guesses.
Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN_* (same as channel_stats.py).
"""
import argparse, json, os, re, sys, urllib.parse
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from channel_stats import _get, build_rows, channels_to_check, fetch  # noqa: E402
from youtube import API, YouTube, YouTubeError, _req  # noqa: E402

ANALYTICS = os.environ.get('YT_ANALYTICS_BASE', 'https://youtubeanalytics.googleapis.com/v2/reports')
OUT = os.environ.get('RETENTION_DIR', '')      # a folder of the private repo; only the owner may see these numbers
MIN_VIEWS = 100      # under this the curve jumps by chance
NEWEST = 10          # always in the report; older videos only with MIN_VIEWS or more
NEW_WORDS = 2        # captions read per channel per run: one costs 250 of the 10,000 daily YouTube units that uploads need too


class NoAccess(YouTubeError):
    pass


def report(yt, **q):
    q = dict({'ids': 'channel==MINE', 'startDate': '2026-01-01', 'endDate': f'{datetime.now(timezone.utc):%Y-%m-%d}'}, **q)
    code, _, raw = _req('GET', ANALYTICS + '?' + urllib.parse.urlencode(q), headers=yt._auth())
    if code in (401, 403):
        text = raw.decode('utf-8', 'replace')
        if 'has not been used' in text or 'is disabled' in text or 'accessNotConfigured' in text or 'SERVICE_DISABLED' in text:
            raise NoAccess('the "YouTube Analytics API" is not switched on in Google Cloud')
        if 'insufficient' in text.lower():
            raise NoAccess('the token has no yt-analytics.readonly permission: make a new token (studio_agent/README.md step 4B)')
        raise NoAccess(f'YouTube refused (HTTP {code}): {text[:200]}')
    if code != 200:
        raise YouTubeError(f'analytics failed (HTTP {code}): {raw[:200]!r}')
    d = json.loads(raw)
    names = [h['name'] for h in d.get('columnHeaders', [])]
    return [dict(zip(names, r)) for r in d.get('rows') or []]


def stayed(a, dur):
    """Shorts only: engaged views / all views. Our stand-in for Studio's "Stayed to watch", which YouTube does not give to tools."""
    return a['engagedViews'] / a['views'] if a and dur <= 180 and a.get('views') else None


def seconds(iso):
    m = re.match(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', iso or '')
    h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0)
    return h * 3600 + mi * 60 + s


def at(curve, sec):
    """Share of viewers still watching at a second (nearest measured point)."""
    return min(curve, key=lambda p: abs(p[0] - sec))[1]


def drops(curve, dur, n=3):
    """The steepest windows that are clearly worse than the video's own average slide."""
    win = max(2.0, dur * 0.05)
    usual = max(0.0, curve[0][1] - curve[-1][1]) * win / max(dur, 1)
    found = []
    for t, r in curve:
        if t + win <= dur * 0.95:      # everybody leaves at the very end, that is no lesson
            found.append((r - at(curve, t + win), t, t + win))
    out = []
    for loss, a, b in sorted(found, reverse=True):
        if len(out) == n or loss < 0.04 or loss < 1.5 * usual:
            break
        if all(b <= x or a >= y for _, x, y in out):
            out.append((loss, a, b))
    return sorted(out, key=lambda x: x[1])


def bumps(curve, dur):
    """Seconds that are watched again (the line goes up)."""
    win = max(2.0, dur * 0.05)
    best = max(((at(curve, t + win) - r, t, t + win) for t, r in curve if t > dur * 0.1 and t + win < dur * 0.95), default=None)
    return best if best and best[0] >= 0.04 else None


def parse_srt(text):
    out = []
    for m in re.finditer(r'(\d+):(\d\d):(\d\d)[,.](\d+) --> (\d+):(\d\d):(\d\d)[,.](\d+)\s*\n(.*?)(?:\n\s*\n|\Z)', text, re.S):
        g = m.groups()
        t = lambda i: int(g[i]) * 3600 + int(g[i + 1]) * 60 + int(g[i + 2]) + int(g[i + 3]) / 1000
        out.append([round(t(0), 2), round(t(4), 2), ' '.join(g[8].split())])
    return out


def words(yt, vid, budget):
    """The caption lines of our own video, saved once so the daily job does not ask again."""
    path = os.path.join(OUT, 'captions', f'{vid}.json')
    if os.path.exists(path):
        return json.load(open(path, encoding='utf-8'))
    if budget[0] <= 0:
        return None
    budget[0] -= 1
    try:
        tracks = _get(yt, f'captions?part=snippet&videoId={vid}').get('items', [])
    except YouTubeError as e:
        print(f'  no captions {vid}: {e}'); return []
    tracks = [t for t in tracks if t['snippet'].get('language', '').startswith('en')]
    tracks.sort(key=lambda t: t['snippet'].get('trackKind') == 'asr')      # a hand-made track first
    lines = []
    if tracks:
        code, _, raw = _req('GET', f"{API}/captions/{tracks[0]['id']}?tfmt=srt", headers=yt._auth())
        if code != 200:
            print(f'  captions {vid} not readable (HTTP {code})'); return []
        lines = parse_srt(raw.decode('utf-8', 'replace').replace('\r', ''))
    os.makedirs(os.path.dirname(path), exist_ok=True)       # also saved when there are no words (ScaleScope has no voice)
    json.dump(lines, open(path, 'w', encoding='utf-8'), ensure_ascii=False)
    return lines


def said(lines, a, b):
    if lines is None:
        return '(words come with one of the next runs)'
    ends = [n[0] for n in lines[1:]] + [1e9]         # YouTube's own captions overlap: a line is said until the next one starts
    t = ' '.join(w for (s, e, w), n in zip(lines, ends) if min(e, n) > a and s < b)
    t = ' '.join(re.sub(r'\[\s*music\s*\]|[|<>\[\]`]', ' ', t).split())
    return f'"{t[:140]}"' if t else 'no words found: look at our mp4 there'


def video_block(v, dur, views, avg, curve, lines):
    head = [f"### [{v['title'].replace('|', '/')}](https://youtu.be/{v['id']})", '',
            f"{v['dur']} | {views} views | watched on average {avg['averageViewDuration']:.0f} s "
            f"({avg['averageViewPercentage']:.0f}%)" if avg else f"{v['dur']} | {views} views", '']
    st = stayed(avg, dur)
    if st is not None:
        head += [f'Stayed (about): {st * 100:.0f}%, the others swiped on early or it was a replay', '']
    if not curve:
        return head + ['No curve yet: YouTube is 2 to 3 days behind, or there are too few views.', '']
    if views < MIN_VIEWS:
        head += [f'Under {MIN_VIEWS} views: the line can jump by chance. Do not change the format because of it.', '']
    marks = [3, dur / 2, dur * 0.95]
    head.append('Still watching: ' + ', '.join(f'{m:.0f} s = {at(curve, m) * 100:.0f}%' for m in marks))
    ds = drops(curve, dur)
    for loss, a, b in ds:
        head.append(f'- **Leaves {a:.0f}-{b:.0f} s:** {loss * 100:.0f} points lost. Said there: {said(lines, a, b)}')
    if not ds:
        head.append('- No sharp drop: people leave slowly and evenly.')
    up = bumps(curve, dur)
    if up:
        head.append(f'- **Watched again {up[1]:.0f}-{up[2]:.0f} s:** {up[0] * 100:.0f} points up. Said there: {said(lines, up[1], up[2])}')
    return head + ['']


def check(yt, name, now):
    ch, vids = fetch(yt, 50)
    budget = [NEW_WORDS]
    durs = {v['id']: seconds(v.get('contentDetails', {}).get('duration')) for v in vids}
    rows = [r for r in build_rows(vids, now)[0] if r['privacy'] == 'public']
    rows = [r for i, r in enumerate(rows) if i < NEWEST or r['views'] >= MIN_VIEWS]
    if not rows:
        return None
    avg = {r['video']: r for r in report(yt, dimensions='video', metrics='views,engagedViews,averageViewDuration,averageViewPercentage',
                                         filters='video==' + ','.join(r['id'] for r in rows))}
    out, table = [], []
    for r in rows:
        dur = max(durs[r['id']], 1)
        pts = report(yt, dimensions='elapsedVideoTimeRatio', metrics='audienceWatchRatio', filters=f"video=={r['id']}")
        curve = sorted((p['elapsedVideoTimeRatio'] * dur, p['audienceWatchRatio']) for p in pts)
        curve = curve if len(curve) >= 20 else []
        a = avg.get(r['id'])
        out += video_block(r, dur, r['views'], a, curve, words(yt, r['id'], budget) if curve else [])
        table.append((a['averageViewPercentage'] if a else -1, r, at(curve, 3) if curve else None, stayed(a, dur)))
    good = sorted((t for t in table if t[1]['views'] >= MIN_VIEWS and t[0] >= 0), key=lambda t: -t[0])
    top = [f"# Where viewers leave: {name} ({ch['snippet'].get('customUrl', '')})", '',
           f'Updated {now:%Y-%m-%d %H:%M} UTC by `studio_agent/retention.py` (free, YouTube Analytics API). '
           'YouTube\'s numbers are about 2 to 3 days behind. Over 100% = watched again.', '',
           '**Before a new script:** read the drops below, use them on the NEXT video only (a published video cannot be re-cut). '
           'How to read it: skill `viral-research` part C.', '']
    if good:
        top += [f'Best to worst (only videos with {MIN_VIEWS}+ views):', '', '| Watched | Stayed (about) | Still there at 3 s | Views | Length | Video |', '|---|---|---|---|---|---|']
        top += [f"| {p:.0f}% | {f'{s * 100:.0f}%' if s is not None else '-'} | {f'{h * 100:.0f}%' if h is not None else '-'} | {r['views']} | {r['dur']} | {r['title'].replace('|', '/')} |" for p, r, h, s in good] + ['',
                '"Stayed (about)" = engaged views / all views. Near to Studio\'s "Stayed to watch", not the same number: compare our own videos with it. '
                'Low = the first picture and the first words did not stop the thumb. Low "Watched" = the middle is slow.', '']
    return '\n'.join(top + ['## Video by video (newest first)', ''] + out).rstrip() + '\n'


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument('--channel')
    a = ap.parse_args(argv)
    if not OUT:
        print('RETENTION_DIR is not set (a folder of the private repo studio-private-reports): nothing read, nothing written'); return 0
    os.makedirs(OUT, exist_ok=True)
    now, failed = datetime.now(timezone.utc), 0
    for name, c in channels_to_check(a.channel):
        tok = os.environ.get(c['token_secret'])
        if not tok:
            continue
        try:
            yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'), tok)
            yt.verify_channel(c.get('expected_channel_id', ''), c.get('handle', ''))
            md = check(yt, name, now)
            if md:
                open(os.path.join(OUT, f'{name}.md'), 'w', encoding='utf-8').write(md)
            print(f'ok {name}')
        except NoAccess as e:
            print(f'NOT READY {name}: {e}')
        except Exception as e:      # keep going with the other channels
            failed += 1; print(f'FAILED {name}: {e}')
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
