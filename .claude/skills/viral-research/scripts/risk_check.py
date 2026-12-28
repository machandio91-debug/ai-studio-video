"""Free repetition check from research/stats/<channel>.md. Usage: python risk_check.py <channel>"""
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]


def rows(channel):
    out = []
    for line in (ROOT / 'research' / 'stats' / f'{channel}.md').read_text(encoding='utf-8').splitlines():
        if re.match(r'\| 20\d\d-', line):
            m = re.match(r'\| (\S+ \S+) \| \[(.*)\]\((\S+)\) \| ([\d:]+) \| ([^|]+) \| \d+ \| (\d+) ', line)
            if m:
                out.append(dict(date=m[1], title=m[2], url=m[3], length=m[4], privacy=m[5].strip(), views=int(m[6])))
    return out


def shape(title):
    if re.search(r'\bvs\b', title, re.I):
        return 'X vs Y'
    first = title.split()[0]
    if re.match(r'[\d$]', first):
        return 'starts with a number'
    first = first.strip(',.:').capitalize()
    return first + (' ...?' if title.rstrip().endswith('?') else ' ...')


def level(share):
    return 'HIGH' if share > .5 else 'MEDIUM' if share > .25 else 'LOW'


def main(channel):
    data = rows(channel)
    if not data:
        sys.exit(f'no videos found for {channel}')
    n = len(data)
    print(f'{channel}: {n} latest videos in the stats file')
    top, count = Counter(shape(r['title']) for r in data).most_common(1)[0]
    print(f'title shape: most used "{top}" {count}/{n} -> {level(count / n)}')
    print('all shapes:', dict(Counter(shape(r['title']) for r in data).most_common()))
    secs = [sum(int(p) * 60 ** i for i, p in enumerate(reversed(r['length'].split(':')))) for r in data]
    same = max(sum(abs(s - t) <= 1 for t in secs) for s in secs)
    print(f'length: {same}/{n} within 1 second of each other -> {level(same / n)}')
    public = [r for r in data if r['privacy'] == 'public']
    low = [r for r in public if r['views'] < 20]
    print(f'views: {len(low)}/{len(public)} public videos under 20 views')
    print('Now look at the covers and scripts by eye (SKILL.md part B, step 3): this script cannot see them.')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__))
