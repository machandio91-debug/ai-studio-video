"""
Anti mass-produced rules, checked before every upload (owner's rule, 18 Dec 2026).

YouTube limits channels whose videos look mass-produced or repetitive: the same template, the same
voice on several channels, the same topic twice, clickbait titles. These checks stop that before
an upload. Used by upload_ready.py and desert_daily/daily.py.

  python studio_agent/content_rules.py "<title>" <channel> [--long] [--date YYYY-MM-DD]   # check one title
"""
import json, os, re, sys, datetime as dt

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# Clickbait that misleads or begs: never in a title.
CLICKBAIT = ["you won't believe", 'you wont believe', 'everyone laughed', 'everyone said', 'shocking',
             'gone wrong', 'miracle', "world's rarest", 'nobody believed', 'look what', 'must watch',
             'watch this', 'watch till the end', 'wait for it', 'insane', '100% real']
EMOJI = re.compile('[\U0001F000-\U0001FAFF\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]')
STOP = set('a an the of to in on at for and or is are was be it its this that these those what if how why '
           'do does did you your we our they their he his she her from into with by as up out every here '
           'really ever'.split())
# Health channel (Neon Pulse 2D): YouTube's medical-misinformation policy. Never promise a cure or a fast result.
HEALTH_PROMISES = ['cure', 'cures', 'detox', 'melt fat', 'melts fat', 'overnight', 'instantly', 'guaranteed',
                   'doctors hate', 'miracle', 'reverse diabetes', 'no diet', 'without exercise', 'flat belly in']
MONEY = re.compile(r'\$|\b(dollars?|penn(y|ies)|money|billion(aire)?s?|trillion)\b', re.I)
MAX_TITLE = 70
MAX_PER_DAY = 2           # uploads (public or scheduled) per channel per day
SAME_TOPIC_DAYS = 14      # no second video on the same topic inside this window


def channels():
    return json.load(open(os.path.join(HERE, 'channels.json'), encoding='utf-8'))['channels']


def voice_for(channel):
    """The channel's own narrator voice (Kokoro). Every channel has a different one."""
    return channels()[channel]['voice']


def voice_problems(cfg=None):
    """Two different YouTube channels must never share a narrator voice."""
    cfg = cfg or channels()
    seen, out = {}, []
    for key, ch in cfg.items():
        h, v = ch.get('handle', key).lower(), ch.get('voice')
        if not v:
            out.append(f'{key}: no voice set'); continue
        if v in seen and seen[v] != h:
            out.append(f'voice {v} is used by {seen[v]} and {h}: give each channel its own voice')
        seen.setdefault(v, h)
    return out


def words(title):
    t = EMOJI.sub(' ', title.lower()).replace('’', "'")
    return {w.strip("'") for w in re.findall(r"[a-z0-9%']+", t) if w.strip("'") not in STOP and len(w) > 1}


def title_problems(title):
    out, low = [], title.lower().replace('’', "'")
    if EMOJI.search(title):
        out.append('emoji in the title')
    if '#' in title:
        out.append('hashtag in the title (put 3 hashtags in the description)')
    for p in CLICKBAIT:
        if p in low:
            out.append(f'clickbait phrase "{p}"')
    if len(title) > MAX_TITLE:
        out.append(f'title longer than {MAX_TITLE} characters')
    if sum(1 for w in re.findall(r'[A-Za-z]{3,}', title) if w.isupper()) > 1:
        out.append('more than one ALL-CAPS word')
    return out


def tag_problems(tags, is_short):
    if not is_short and any(t.lower().lstrip('#') in ('shorts', 'short') for t in tags):
        return ['"shorts" tag on a long video']
    return []


def stats_rows(channel):
    """(date, title) of the channel's videos from research/stats/<channel>.md (daily Channel Stats)."""
    base = channel.split('_')[0]
    p = os.path.join(ROOT, 'research', 'stats', f'{base}.md')
    rows = []
    if not os.path.exists(p):
        return rows
    for line in open(p, encoding='utf-8'):
        m = re.match(r'\|\s*(\d{4}-\d{2}-\d{2})[^|]*\|\s*\[(.+?)\]\(https://youtu', line)
        if not m:
            continue
        day = m.group(1)
        s = re.search(r'scheduled (\d{1,2}) ([A-Z][a-z]{2})', line)   # scheduled videos: use the publish day
        if s:
            y = int(day[:4])
            d = dt.datetime.strptime(f'{s.group(1)} {s.group(2)} {y}', '%d %b %Y').date()
            day = d.isoformat()
        rows.append((day, m.group(2)))
    return rows


def repeat_problems(title, channel, day=None, rows=None):
    """Same topic as a recent video on this channel, or too many uploads on one day."""
    day = day or dt.date.today().isoformat()
    rows = stats_rows(channel) if rows is None else rows
    d0 = dt.date.fromisoformat(day)
    mine, out = words(title), []
    for d, t in rows:
        if t.strip().lower() == title.strip().lower():
            out.append(f'same title already on the channel: "{t}"'); continue
        if abs((dt.date.fromisoformat(d) - d0).days) > SAME_TOPIC_DAYS:
            continue
        other = words(t)
        shared = mine & other
        if mine and other and (len(shared) >= 3 or len(shared) / len(mine | other) >= 0.5):
            out.append(f'same topic as "{t}" ({d}): shared words {sorted(shared)}')
    n = sum(1 for d, _ in rows if d == day)
    if n >= MAX_PER_DAY:
        out.append(f'{n} videos already on {day}: max {MAX_PER_DAY} a day per channel')
    return out


def other_channel_problems(title, channel, day=None, rows=None, days=30):
    """The same idea on two of our YouTube channels inside a month (it happened in December: "speed doubles every second")."""
    d0, mine, out = dt.date.fromisoformat(day or dt.date.today().isoformat()), words(title), []
    if rows is None:
        rows = [(c, d, t) for c in ('explainerwithmr', 'scalescope', 'neonpulse2d') if c != channel.split('_')[0] for d, t in stats_rows(c)]
    for c, d, t in rows:
        other = words(t)
        shared = mine & other
        if abs((dt.date.fromisoformat(d) - d0).days) <= days and mine and other and (len(shared) >= 3 or len(shared) / len(mine | other) >= 0.5):
            out.append(f'same idea as "{t}" on our channel {c} ({d}): shared words {sorted(shared)}')
    return out


def template_warning(title, channel, rows=None):
    """Not a block: warns when most recent titles start the same way."""
    rows = stats_rows(channel) if rows is None else rows
    first = lambda t: ' '.join(re.findall(r'[a-z]+', t.lower())[:2])
    recent = [first(t) for _, t in rows[:5]]
    if recent and recent.count(first(title)) >= 3:
        return f'3+ of the last 5 titles also start with "{first(title)}": vary the title shape'
    return ''


def shape_problems(title, channel, rows=None):
    """Title shape rules (owner, 19 Dec 2026, from the channel audit):
    - every channel: not the same opening as 3 of the last 5 titles ("What If..." every day looks mass-produced)
    - ScaleScope: the "X vs Y: who wins?" series, so the title is a question or has "vs" (flat statements got 1-5 views)"""
    out = []
    w = template_warning(title, channel, rows)
    if w:
        out.append(w)
    if channel.split('_')[0] == 'neonpulse2d':
        low = title.lower()
        bad = [w for w in HEALTH_PROMISES if w in low]
        if bad or re.search(r'\b(lose|drop|burn)\b.*\b\d+\s*(kg|lbs?|pounds?)\b.*\b(in|within)\b', low):
            out.append('Neon Pulse 2D: no medical / extreme promise in the title (' + (', '.join(bad) or 'lose X in Y days')
                       + '): health titles must be safe and evidence-based')
    if channel.split('_')[0] == 'scalescope' and '?' not in title and not re.search(r'\bvs\.?\b', title, re.I):
        out.append('ScaleScope title must be a question or "X vs Y" (the scale-battle series), not a flat statement')
    if channel.split('_')[0] == 'scalescope':
        recent = [t for _, t in (stats_rows(channel) if rows is None else rows)[:5]]
        if MONEY.search(title) and sum(bool(MONEY.search(t)) for t in recent) >= 1:
            out.append('one of the last 5 ScaleScope videos is already a money sum (max 1 a week): take animals, space, buildings or the sea')
        how = re.compile(r'how (long|much|many|far|big|tall)\b', re.I)
        if how.match(title) and sum(bool(how.match(t)) for t in recent) >= 2:
            out.append('2+ of the last 5 ScaleScope titles already start with "How long / much / far": use another title shape')
    return out


def check(title, channel, tags=(), is_short=True, day=None, rows=None):
    """All blocking problems for one upload (empty list = OK to upload)."""
    rows = stats_rows(channel) if rows is None else rows
    return (title_problems(title) + tag_problems(list(tags), is_short) + repeat_problems(title, channel, day, rows)
            + shape_problems(title, channel, rows))


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2:
        raise SystemExit(__doc__)
    day = a[a.index('--date') + 1] if '--date' in a else None
    probs = check(a[0], a[1], is_short='--long' not in a, day=day) + voice_problems()
    print('\n'.join('PROBLEM: ' + p for p in probs) or 'OK')
    sys.exit(1 if probs else 0)
