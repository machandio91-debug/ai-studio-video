"""Monthly review of every outlet: which videos won, which did not (read-only). Data: same as views_sheet.py.
  python studio_agent/monthly_review.py fb.jsonl 2026-12 [extra.jsonl]   -> markdown tables on stdout
research/stats only keeps each channel's newest 15 videos, so pass the rest in extra.jsonl (from vidiq_channel_videos, popular=true),
one line per video: {"outlet": "@explainerwithmr", "date": "2026-12-13", "title": "...", "views": 1283, "url": "https://youtu.be/ID", "dur": "PT42S"}
Videos of the last 2 days are left out (too early). YouTube lengths come from research/stats on origin/main.
Median = half the videos got more, half less. A "winner" needs 100+ views and 3x the outlet's median."""
import datetime as dt, json, re, statistics as st, subprocess, sys
from views_sheet import load, YT, FB, NEW


def lengths(fb_file):
    out = {}
    for f, _ in YT:
        t = subprocess.run(['git', 'show', f'origin/main:research/stats/{f}.md'], capture_output=True, text=True, check=True).stdout
        out.update({u: l for u, l in re.findall(r'\]\((https://youtu\.be/\S+)\) \| ([\d:]+) \|', t)})
    for line in open(fb_file, encoding='utf-8'):
        r = json.loads(line) if line.strip() else {}
        if r.get('id'):
            out[f"https://www.facebook.com/reel/{r['id']}/"] = f"0:{int(r['s'] or 0):02d}" if (r['s'] or 0) < 60 else f"{int(r['s'])//60}:{int(r['s'])%60:02d}"
    return out


def main():
    fb_file, month = sys.argv[1:3]
    _, _, _, videos = load(fb_file)
    lens = lengths(fb_file)
    if len(sys.argv) > 3:
        best = {v[4]: v for v in videos}
        for line in open(sys.argv[3], encoding='utf-8'):
            if not line.strip():
                continue
            r = json.loads(line)
            if r['url'] not in best or best[r['url']][3] < r['views']:
                best[r['url']] = (r['outlet'], r['date'], r['title'], r['views'], r['url'])
            m = re.fullmatch(r'PT(?:(\d+)M)?(?:(\d+)S)?', r['dur'])
            lens[r['url']] = f"{int(m[1] or 0)}:{int(m[2] or 0):02d}"
        videos = sorted(best.values(), key=lambda v: -v[3])
    videos = [v for v in videos if 'Desert' not in v[0]]  # shut down by the owner, 27 Dec 2026
    cutoff = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=2)).date().isoformat()
    print(f'# Monthly review {month}: numbers\n\nViews so far, videos published in {month}, up to {cutoff} (about 2 days old or more). Newer videos had less time to collect views.\n')
    is_long = lambda v: int(lens.get(v[4], '0:00').split(':')[0]) >= 3
    for name, long in [(n, k) for _, n in YT for k in (False, True) if 'Desert' not in n] + [(n, False) for _, n in FB + NEW if 'Desert' not in n]:
        mine = [v for v in videos if v[0] == name and is_long(v) == long and v[1].startswith(month) and v[1] <= cutoff]
        name += ' (long videos)' if long else ''
        if not mine and long:
            continue
        if not mine:
            print(f'## {name}\n\nNo video old enough to judge.\n'); continue
        med = st.median(v[3] for v in mine)
        total = sum(v[3] for v in mine)
        print(f'## {name}\n\n{len(mine)} videos | {total:,} views | median {med:g} | top 3 = {sum(v[3] for v in mine[:3]) / total * 100 if total else 0:.0f}% of views\n')
        print('| Views | Date | Length | Video | |\n|---|---|---|---|---|')
        for i, v in enumerate(mine):
            if i < 5 or i >= len(mine) - 3:
                win = 'WINNER' if v[3] >= 100 and v[3] >= 3 * med else ''
                print(f"| {v[3]:,} | {v[1]} | {lens.get(v[4], '?')} | [{v[2].replace('|', '/')[:80]}]({v[4]}) | {win} |")
        print()


main()
