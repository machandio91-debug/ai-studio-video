"""Check a YouTube package JSON for common mistakes. Standard library only.

Usage: python check_package.py package.json
JSON: {"titles": [...], "thumbnail_texts": [...], "description": "...", "tags": [...]}
Exit code 1 if anything must be fixed (FAIL), else 0.
"""
import json, re, sys


def words(s):
    return set(re.findall(r"[a-z0-9']+", s.lower())) - {'the', 'a', 'an', 'of', 'to', 'in', 'you', 'is', 'and', 'if', 'for', 'on', 'how'}


def chapters(desc):
    out = []
    for line in desc.splitlines():
        m = re.match(r'\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s+\S', line)
        if m:
            h, mm, ss = int(m.group(1) or 0), int(m.group(2)), int(m.group(3))
            out.append(h * 3600 + mm * 60 + ss)
    return out


def check(p):
    res = []
    add = lambda lvl, msg: res.append((lvl, msg))
    titles = p.get('titles') or []
    if not titles:
        add('FAIL', 'no titles')
    for i, t in enumerate(titles, 1):
        if len(t) > 60:
            add('WARN', f'title {i} is {len(t)} chars (keep <= 60): {t}')
        if len(t) > 100:
            add('FAIL', f'title {i} is over YouTube limit of 100 chars')
        letters = [c for c in t if c.isalpha()]
        if letters and sum(c.isupper() for c in letters) / len(letters) > 0.7:
            add('WARN', f'title {i} is mostly CAPS')
    best = titles[0] if titles else ''
    for i, tt in enumerate(p.get('thumbnail_texts') or [], 1):
        n = len(tt.split())
        if n > 4:
            add('WARN', f'thumbnail text {i} has {n} words (use 0-4)')
        w = words(tt)
        if w and best and len(w & words(best)) / len(w) >= 0.6:
            add('WARN', f'thumbnail text {i} repeats title #1: "{tt}"')
    tags = p.get('tags') or []
    if not 8 <= len(tags) <= 15:
        add('WARN', f'{len(tags)} tags (aim for 8-15 relevant ones)')
    total = sum(len(t) for t in tags) + max(0, len(tags) - 1)
    if total > 500:
        add('FAIL', f'tags total {total} chars (YouTube limit 500)')
    if len({t.lower() for t in tags}) != len(tags):
        add('WARN', 'duplicate tags')
    desc = p.get('description') or ''
    if len(desc) > 5000:
        add('FAIL', f'description {len(desc)} chars (limit 5000)')
    tags_in_desc = re.findall(r'(?<!\w)#\w+', desc)
    if len(tags_in_desc) > 3:
        add('WARN', f'{len(tags_in_desc)} hashtags in description (use <= 3; over 60 makes YouTube ignore all)')
    ch = chapters(desc)
    if ch:
        if ch[0] != 0:
            add('FAIL', 'first chapter must start at 0:00')
        if len(ch) < 3:
            add('FAIL', 'chapters need at least 3 timestamps')
        if any(b - a < 10 for a, b in zip(ch, ch[1:])):
            add('FAIL', 'chapters must be at least 10 s apart and in order')
    else:
        add('WARN', 'no chapters found in description')
    first = ' '.join(desc.strip().splitlines()[:2])
    if best and first and not (words(best) & words(first)):
        add('WARN', 'first 2 description lines share no keyword with title #1')
    return res


def main(argv):
    if len(argv) != 2:
        print(__doc__); return 2
    p = json.load(open(argv[1], encoding='utf-8'))
    res = check(p)
    for lvl, msg in res:
        print(f'{lvl}: {msg}')
    if not res:
        print('PASS: package looks good')
    return 1 if any(l == 'FAIL' for l, _ in res) else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
