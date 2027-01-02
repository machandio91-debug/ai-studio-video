"""
Free channel stats for every channel (no vidIQ needed).

Uses each channel's existing refresh token (youtube.readonly scope) and the YouTube Data API to read
the latest uploads: views, likes, comments, views per hour, and how each video compares with the
channel's usual video (median views/hour of the last uploads). Writes research/stats/<channel>.md.

  python studio_agent/channel_stats.py               # all channels that have a token in env
  python studio_agent/channel_stats.py --channel scalescope
Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN_* (from channels.json token_secret).
"""
import argparse, json, os, re, statistics, sys
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from youtube import YouTube, YouTubeError, API, _req  # noqa: E402

ROOT = os.path.dirname(HERE)
OUT_DIR = os.path.join(ROOT, 'research', 'stats')
N_VIDEOS = 15


def _get(yt, path):
    code, _, raw = _req('GET', f'{API}/{path}', headers=yt._auth())
    if code != 200:
        raise YouTubeError(f'GET {path.split("?")[0]} failed (HTTP {code}): {raw[:300]!r}')
    return json.loads(raw)


def parse_time(s):
    return datetime.strptime(s, '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=timezone.utc)


def fetch(yt, n=N_VIDEOS):
    ch = _get(yt, 'channels?part=snippet,statistics,contentDetails,brandingSettings&mine=true')['items'][0]
    uploads = ch['contentDetails']['relatedPlaylists']['uploads']
    items = _get(yt, f'playlistItems?part=contentDetails&maxResults={n}&playlistId={uploads}').get('items', [])
    ids = [i['contentDetails']['videoId'] for i in items]
    vids = _get(yt, 'videos?part=snippet,statistics,status,contentDetails&id=' + ','.join(ids))['items'] if ids else []
    return ch, vids


def dur_text(iso):
    m = re.match(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', iso or '')
    if not m:
        return '?'
    h, mi, se = (int(x or 0) for x in m.groups())
    return f'{h}:{mi:02d}:{se:02d}' if h else f'{mi}:{se:02d}'


def privacy_text(st):
    p = st.get('privacyStatus', '?')
    if p == 'private' and st.get('publishAt'):
        t = parse_time(st['publishAt'].replace('.000Z', 'Z'))
        pkt = t.timestamp() + 5 * 3600
        return 'scheduled ' + datetime.fromtimestamp(pkt, timezone.utc).strftime('%d %b %I:%M %p PKT')
    return p


def build_rows(vids, now):
    rows = []
    for v in vids:
        st, sn = v.get('statistics', {}), v['snippet']
        pub = parse_time(sn['publishedAt'])
        hours = max((now - pub).total_seconds() / 3600, 1)
        views = int(st.get('viewCount', 0))
        rows.append({'id': v['id'], 'title': sn['title'], 'privacy': privacy_text(v.get('status', {})),
                     'published': pub, 'hours': hours, 'dur': dur_text(v.get('contentDetails', {}).get('duration')), 'views': views,
                     'likes': int(st.get('likeCount', 0)), 'comments': int(st.get('commentCount', 0)),
                     'vph': views / hours})
    public = [r['vph'] for r in rows if r['privacy'] == 'public']
    med = statistics.median(public) if public else 0
    for r in rows:
        r['vs'] = (r['vph'] / med) if med and r['privacy'] == 'public' else None
    rows.sort(key=lambda r: r['published'], reverse=True)
    return rows, med


MIN_VIEWS = 30  # below this the numbers are too small to judge


def verdict(r):
    if r['privacy'] != 'public':
        return 'not public yet'
    if r['hours'] < 48:
        return 'wait (under 48h)'
    if r['views'] < MIN_VIEWS and (r['vs'] or 0) >= 0.5:
        return 'too few views to judge'
    if r['vs'] is None or r['hours'] > 14 * 24:
        return '-'  # older videos naturally slow down; judge only 2-14 days old
    if r['vs'] >= 1.5:
        return 'WINNER: make more like this'
    if r['vs'] < 0.5:
        return 'weak: check title/thumbnail'
    return 'normal'


def branding(ch):
    """Profile picture + banner URLs, so a logo/banner change can be checked."""
    th = ch.get('snippet', {}).get('thumbnails', {})
    avatar = (th.get('high') or th.get('medium') or th.get('default') or {}).get('url', '')
    banner = ch.get('brandingSettings', {}).get('image', {}).get('bannerExternalUrl', '')
    return avatar, (banner + '=w2560' if banner else '')


def save_branding(name, ch, folder):
    import urllib.request
    os.makedirs(folder, exist_ok=True)
    for kind, url in zip(('avatar', 'banner'), branding(ch)):
        if url:
            try:
                urllib.request.urlretrieve(url, os.path.join(folder, f'{name}_{kind}.jpg'))
            except Exception as e:
                print(f'  could not download {kind}: {e}')


def to_markdown(name, ch, rows, med, now):
    s = ch.get('statistics', {})
    avatar, banner = branding(ch)
    out = [f"# Channel stats: {name} ({ch['snippet'].get('customUrl', '')})", '',
           f"Channel ID: `{ch['id']}` | Updated {now:%Y-%m-%d %H:%M} UTC by `studio_agent/channel_stats.py` (free, YouTube Data API).", '',
           f"Subscribers: {s.get('subscriberCount', 'hidden')} | Total views: {s.get('viewCount', 0)} | "
           f"Videos: {s.get('videoCount', 0)} | Usual video: {med:.1f} views/hour", '',
           f"Name: {ch['snippet'].get('title', '')} | Profile picture: {f'[link]({avatar})' if avatar else 'none'} | "
           f"Banner: {f'[link]({banner})' if banner else 'none'}", '',
           '"vs usual" = this video\'s views per hour / the median of recent public videos. '
           'Read it after 48 h (roadmap step 10).', '',
           '| Published (UTC) | Title | Length | Privacy | Age h | Views | Likes | Comments | Views/h | vs usual | Verdict |',
           '|---|---|---|---|---|---|---|---|---|---|---|']
    for r in rows:
        title = r['title'].replace('|', '/')
        vs = f"{r['vs']:.1f}x" if r['vs'] is not None else '-'
        if r['privacy'] != 'public':      # this file is public: the numbers of a private video are for the owner only
            out.append(f"| {r['published']:%Y-%m-%d %H:%M} | [{title}](https://youtu.be/{r['id']}) | {r['dur']} | {r['privacy']} | "
                       f"{r['hours']:.0f} | - | - | - | - | - | {verdict(r)} |")
            continue
        out.append(f"| {r['published']:%Y-%m-%d %H:%M} | [{title}](https://youtu.be/{r['id']}) | {r['dur']} | {r['privacy']} | "
                   f"{r['hours']:.0f} | {r['views']} | {r['likes']} | {r['comments']} | {r['vph']:.1f} | {vs} | {verdict(r)} |")
    return '\n'.join(out) + '\n'


def channels_to_check(only=None):
    cfg = json.load(open(os.path.join(HERE, 'channels.json'), encoding='utf-8'))
    cfg = cfg.get('channels', cfg)
    seen, todo = set(), []
    for name, c in cfg.items():
        sec = c.get('token_secret')
        if not sec or sec in seen or (only and name != only):
            continue
        seen.add(sec)  # explainerwithmr + its Shorts share one channel/token
        todo.append((name, c))
    return todo


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('--channel')
    a = ap.parse_args(argv)
    os.makedirs(OUT_DIR, exist_ok=True)
    now = datetime.now(timezone.utc)
    summary, failed = [], 0
    for name, c in channels_to_check(a.channel):
        tok = os.environ.get(c['token_secret'])
        if not tok:
            print(f'skip {name}: no {c["token_secret"]} secret')
            continue
        try:
            yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'), tok)
            yt.verify_channel(c.get('expected_channel_id', ''), c.get('handle', ''))
            ch, vids = fetch(yt)
            rows, med = build_rows(vids, now)
            md = to_markdown(name, ch, rows, med, now)
            open(os.path.join(OUT_DIR, f'{name}.md'), 'w', encoding='utf-8').write(md)
            summary.append(md)
            if os.environ.get('BRANDING_DIR'):
                save_branding(name, ch, os.environ['BRANDING_DIR'])
            print(f'ok {name}: {len(rows)} videos')
        except Exception as e:  # keep going with the other channels
            failed += 1
            print(f'FAILED {name}: {e}')
    step = os.environ.get('GITHUB_STEP_SUMMARY')
    if step and summary:
        open(step, 'a', encoding='utf-8').write('\n\n'.join(summary))
    return 1 if failed and not summary else 0


if __name__ == '__main__':
    sys.exit(main())
