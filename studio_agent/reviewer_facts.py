"""Reviewer View, the facts: what a person at YouTube sees first when they open our channel (public videos only).

Idea from enricpedro/factum-skills "Reviewer View" by Enric (x.com/enricpedro), Factum Club (factumclub.com), MIT. Own code.
Writes research/review/<channel>_facts.md: newest 20 + 10 most viewed public videos and plain counts. No score, no verdict:
Claude reads it and answers the questions in .claude/skills/viral-research/SKILL.md part D.

  python studio_agent/reviewer_facts.py [--channel scalescope]     # needs the YT_* secrets: workflow "Channel Stats", review = true
"""
import argparse, os, re, sys
from collections import Counter
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import channel_stats as cs  # noqa: E402

OUT = os.path.join(cs.ROOT, 'research', 'review')
SKIP = {'desertcropsworld', 'cybersafe'}     # Desert is shut down (owner, 27 Dec 2026)


def opening(title, n=2):
    return ' '.join(re.findall(r"[\w'$]+", title.lower())[:n])


def repeated_lines(descs):
    """Description lines that stand in 3 or more videos, most used first."""
    c = Counter(l for d in descs for l in {x.strip() for x in d.splitlines()} if len(l) > 15)
    return [(l, n) for l, n in c.most_common() if n >= 3]


def pick(vids, newest=20, top=10):
    pub = [v for v in vids if v.get('status', {}).get('privacyStatus') == 'public']
    pub.sort(key=lambda v: v['snippet']['publishedAt'], reverse=True)
    views = lambda v: int(v.get('statistics', {}).get('viewCount', 0))
    return pub[:newest], sorted(pub, key=views, reverse=True)[:top], len(pub)


def report(name, ch, vids, now):
    new, top, total = pick(vids)
    sn, n = ch['snippet'], len(new)
    row = lambda v: (f"| {v['snippet']['publishedAt'][:10]} | [{v['snippet']['title'].replace('|', '/')}](https://youtu.be/{v['id']}) | "
                     f"{cs.dur_text(v['contentDetails'].get('duration'))} | {v['statistics'].get('viewCount', 0)} | "
                     f"{v['statistics'].get('likeCount', 0)} | {v['statistics'].get('commentCount', 0)} |")
    head = ['| Date | Title | Length | Views | Likes | Comments |', '|---|---|---|---|---|---|']
    opens = [f'"{o}" x{c}' for o, c in Counter(opening(v['snippet']['title']) for v in new).most_common() if c > 1]
    lens = [f'{d} x{c}' for d, c in Counter(cs.dur_text(v['contentDetails'].get('duration')) for v in new).most_common() if c > 1]
    days = Counter(v['snippet']['publishedAt'][:10] for v in new)
    kids = sum(bool(v['status'].get('madeForKids')) for v in new)
    out = [f"# Reviewer facts: {sn.get('title')} ({sn.get('customUrl', '')})", '',
           f'{now:%Y-%m-%d} | public videos read: {total} (from the last 50 uploads) | subscribers {ch["statistics"].get("subscriberCount", "?")} | '
           f'since {sn["publishedAt"][:10]} | country {sn.get("country", "not set")}', '',
           '## About text', '', sn.get('description', '').strip() or '(empty)', '', '## Newest', ''] + head + [row(v) for v in new]
    out += ['', '## Most viewed', ''] + head + [row(v) for v in top]
    out += ['', f'## Counts over the newest {n}', '',
            '- same title opening: ' + (', '.join(opens) or 'none twice'),
            '- same length: ' + (', '.join(lens) or 'none twice'),
            f'- most uploads on one day: {max(days.values()) if days else 0}',
            f'- made for kids: {kids} of {n}',
            f'- no description: {sum(not v["snippet"].get("description", "").strip() for v in new)} of {n}', '',
            '## Description lines used in 3 or more of them', '']
    out += [f'- {c} of {n}: {l[:160]}' for l, c in repeated_lines([v['snippet'].get('description', '') for v in new])] or ['none']
    out += ['', '## Newest 5 descriptions in full', '']
    for v in new[:5]:
        out += [f"### {v['snippet']['title']}", '', v['snippet'].get('description', '').strip() or '(empty)', '']
    return '\n'.join(out).rstrip() + '\n'


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('--channel')
    a = ap.parse_args(argv)
    os.makedirs(OUT, exist_ok=True)
    now, bad = datetime.now(timezone.utc), 0
    for name, c in cs.channels_to_check(a.channel):
        tok = os.environ.get(c['token_secret'])
        if name in SKIP or not tok:
            print(f'skip {name}')
            continue
        try:
            yt = cs.YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'), tok)
            yt.verify_channel(c.get('expected_channel_id', ''), c.get('handle', ''))
            ch, vids = cs.fetch(yt, 50)
            open(os.path.join(OUT, f'{name}_facts.md'), 'w', encoding='utf-8').write(report(name, ch, vids, now))
            print(f'ok {name}')
        except Exception as e:  # keep going with the other channels
            bad += 1
            print(f'FAILED {name}: {e}')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
