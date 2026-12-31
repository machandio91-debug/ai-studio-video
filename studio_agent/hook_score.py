"""Hook score for EVERY channel and Page (owner, 31 Dec 2026). Runs inside preflight.py before every upload.

Built from our own retention reports and ten 1M+ Shorts read with vidIQ (research/hooks/2026-12-31.md). It cannot promise views:
it stops an opening whose weak spot we can already see. Tested 31 Dec 2026 on 19 of our Shorts: the WORD checks alone did not separate the ones
where viewers stayed (rank correlation 0.05), so a 10/10 here is the minimum, not the goal. The picture mattered more: see motion() below.

info.json needs:
  "hook": {"line": "<first sentence, exactly as spoken; no voice = the big text on screen>",
           "next": "<the second sentence, exactly as spoken; no voice = the second text>",
           "first_picture": "<the ONE big thing on screen at second 0 and what it does at once>",
           "subject": "<the one thing it is about: flamingo, fat, blinks>",
           "others": ["<2 or more other first lines you wrote and did not use>"],
           "second_picture": {"at": 4, "what": "<the NEW picture that comes on at that second>"},
           "answer_at": 14}          (second where the promise of the first line is answered; not needed for a long)

  python studio_agent/hook_score.py ready/<folder>              # score of one folder
  python studio_agent/hook_score.py --line "..." --next "..."   # only the words, while you are still writing
"""
import glob, json, os, re, subprocess, sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEED = 9            # of 10, the same bar as channel-plan/HOOK_SYSTEM.md
SLOW = ('today', 'in this video', "let's", 'lets ', 'have you ever', 'did you know', 'imagine', 'welcome', 'hello', 'hi ', 'hey ',
        'in this short', 'here are', 'this is a video')
RESTART = re.compile(r"^(rewind|day one|day 1|week one|minute one|minute 1|age one|step one|level one|first,|first of all|but first|to understand|let's go back|"
                     r"long ago|millions of years ago|it all started|to begin)\b", re.I)
JOIN = re.compile(r"\b(because|which|although|while|whereas|however|so that)\b", re.I)
# Openings that work by fear, by a lie or by begging. Never, whatever the score.
TRUST = re.compile(r"doctors? (hate|hide|don't want|won't tell)|they don'?t want you|nobody (is )?tell(s|ing) you|you won'?t believe|gone wrong|before it'?s too late|"
                   r"stop scrolling|don'?t scroll|wait (for|until|till) the end|watch (until|till) the end|number \d+ will|will shock you|share this|you('re| are) (going to die|dying) if|"
                   r"silent killer|cures?\b|detox|miracle", re.I)
VERBS = {'count', 'jump', 'look', 'try', 'hold', 'press', 'close', 'guess', 'listen', 'touch', 'stand', 'drop', 'pick', 'put', 'be', 'watch', 'spend', 'never', 'meet'}
NUM = re.compile(r"\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|hundred|thousand|million|billion|half|double|twice)\b", re.I)
MOST = re.compile(r"\b(\w+est|most|only|every|never|always|no one|nobody)\b", re.I)


def words(s):
    return re.findall(r"[\w'’-]+", s or '')


def same_word(a, b):
    a, b = a.lower(), b.lower()
    n = max(3, min(len(a), len(b)) - 2)
    return a[:n] == b[:n]


def has(subject, text):
    return any(same_word(s, w) for s in words(subject) if len(s) > 2 for w in words(text))


def word_checks(line, nxt, is_long=False):
    """The four checks that need only the words: [(ok, message)]"""
    lim, low = (14 if is_long else 10), line.strip().lower()
    w = words(line)
    return [
        (0 < len(w) <= lim, f'first line has {len(w)} words, max {lim}'),
        (line.count(',') <= 1 and not JOIN.search(line) and len(re.findall(r'[.!?](?=\s+\S)', line)) == 0,
         'first line must be ONE simple idea (one sentence, at most one comma, no because / which / while)'),
        (not low.startswith(SLOW) and ('?' in line or bool(re.search(r'\byou(r|\'re|’re)?\b', low)) or bool(NUM.search(low)) or bool(MOST.search(low)) or (w and w[0].lower() in VERBS)),
         'first line opens nothing or starts slowly (today / imagine / did you know / hello ...): make it a plain question, something for the viewer to do, something happening to "you", or one number'),
        (bool(words(nxt)) and not RESTART.search(nxt.strip()) and len(words(nxt)) <= 16,
         'second line must go on at once with the first real fact (max 16 words, no "Rewind", "Day one", "Minute one", "First"): our Shorts lose most viewers there'),
    ]


def when(info):
    try:
        t = datetime.fromisoformat(str(info.get('publish_at')).replace('Z', '+00:00'))
        return t if t.tzinfo else t.replace(tzinfo=timezone.utc)
    except ValueError:
        return None


def outlet(info):
    return 'fb' + str(info['facebook_page']) if 'facebook_page' in info else str(info.get('channel') or '').split('_')[0]


def earlier_lines(folder, info, last=3):
    """First lines of the last videos of the same channel / Page that go out before this one, newest first."""
    now, rows = when(info) or datetime.max.replace(tzinfo=timezone.utc), []
    for p in glob.glob(os.path.join(ROOT, 'ready', '*', 'info.json')):
        if os.path.abspath(os.path.dirname(p)) == os.path.abspath(folder):
            continue
        try:
            i = json.load(open(p, encoding='utf-8'))
        except ValueError:
            continue
        if isinstance(i.get('hook'), dict) and outlet(i) == outlet(info) and when(i) and when(i) <= now:
            rows.append((when(i), str(i['hook'].get('line') or '')))
    return [l for _, l in sorted(rows, reverse=True)[:last]]


def number(x):
    return float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else None


def score(info, seconds=None, before=()):
    """(points, [what to fix], [hard stops])"""
    h, is_long = info['hook'], info.get('format') == 'long' or (info.get('format') is None and (seconds or 0) >= 60 and 'facebook_page' not in info)
    line, nxt, sub = (str(h.get(k) or '').strip() for k in ('line', 'next', 'subject'))
    title = info.get('title') or str(info.get('description') or '')[:125]
    checks = word_checks(line, nxt, is_long)
    checks.append((bool(sub) and has(sub, line + ' ' + nxt) and has(sub, title),
                   f'subject "{sub}" must be said in the first two lines AND stand in the title (Reel: first 125 characters of the description): one promise, not two'))
    checks.append((len(words(str(h.get('first_picture') or ''))) >= 5,
                   'first_picture: the ONE big thing at second 0 and what it does at once, in 5+ words (no wide view with a tiny figure and many labels)'))
    sp = h.get('second_picture') if isinstance(h.get('second_picture'), dict) else {}
    at, late = number(sp.get('at')), 15 if is_long else 6
    checks.append((at is not None and 1.5 <= at <= late and len(words(str(sp.get('what') or ''))) >= 4,
                   f'second_picture: a NEW picture between second 2 and {late}, described in 4+ words'))
    ans = number(h.get('answer_at'))
    checks.append((is_long or (ans is not None and ans > 0 and (seconds is None or ans <= seconds * 2 / 3 + 0.5)),
                   'answer_at: the promise of the first line must be answered in the first two thirds of the video'))
    others = {str(o).strip().lower() for o in h.get('others') or [] if len(words(str(o))) >= 3} if isinstance(h.get('others'), list) else set()
    checks.append((len(others - {line.lower()}) >= 2, 'write at least 2 other first lines and choose the best ("others")'))
    start = [x.lower() for x in words(line)[:2]]
    checks.append((not any([x.lower() for x in words(b)[:2]] == start for b in before),
                   f'one of the last {len(before)} videos also opened with "{" ".join(start)}": open another way'))
    stops = []
    if TRUST.search(line + ' ' + nxt):
        stops.append('hook uses fear, a false promise or begging ("' + TRUST.search(line + ' ' + nxt)[0] + '"): never, whatever the score')
    return sum(bool(ok) for ok, _ in checks), [m for ok, m in checks if not ok], stops


def motion(video):
    """How much of the picture (captions left out) is different from the first frame, at most, within the first 2 seconds, in %.
    15 of our Shorts, 31 Dec 2026: of the 7 where half or more stayed, 6 changed 12% or more; of the other 8, only 2 did. A hint, no proof."""
    w, h = 54, 96
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-t', '2.2', '-vf', f'fps=4,scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True).stdout
    size, top, end = w * h * 3, 8 * w * 3, 70 * w * 3
    fr = [raw[i + top:i + end] for i in range(0, len(raw) - size + 1, size)]
    if len(fr) < 5:
        return None
    px = range(0, end - top, 3)
    return max(sum(max(abs(f[i] - fr[0][i]), abs(f[i + 1] - fr[0][i + 1]), abs(f[i + 2] - fr[0][i + 2])) > 40 for i in px) / len(px) * 100 for f in fr[1:9])


FROZEN, LIVELY = 2, 12


def picture(folder, is_long=False):
    """([hard stops], [notes]) from the finished mp4 itself. Upright videos only: the numbers come from Shorts."""
    v = os.path.join(folder, 'video.mp4')
    m = None if is_long or not os.path.exists(v) else motion(v)
    if m is None or m >= LIVELY:
        return [], []
    if m < FROZEN:
        return [f'the picture stands still for the first 2 seconds (only {m:.1f}% changes): start inside the movement'], []
    return [], [f'note: only {m:.0f}% of the picture changes in the first 2 seconds; our Shorts that kept viewers mostly change 12% or more. Bigger subject or a bigger move?']


def problems(folder, info, seconds=None):
    """Blocking problems (empty = OK). Page 4 posts the finished YouTube Short, whose hook was scored there."""
    if str(info.get('facebook_page')) == '4' or info.get('video_id') or info.get('comments') or info.get('watermark'):
        return []
    if not isinstance(info.get('hook'), dict):
        return ['info.json needs "hook": {"line", "next", "subject", "others", "second_picture", "answer_at"} (studio_agent/hook_score.py)']
    pts, fix, stops = score(info, seconds, earlier_lines(folder, info))
    still, notes = picture(folder, info.get('format') == 'long' or (seconds or 0) >= 60)
    for n in notes:
        print(n)
    return stops + still + ([f'hook score {pts}/10, needs {NEED}: ' + ' | '.join(fix)] if pts < NEED else [])


def main(argv):
    if argv[:1] == ['--line'] and len(argv) in (2, 4):
        res = word_checks(argv[1], argv[3] if len(argv) == 4 else 'the first real fact')
        for ok, m in res:
            print('  OK ' if ok else '  FIX', m)
        t = TRUST.search(' '.join(argv[1:]))
        print('NEVER: ' + t[0] if t else f'words {sum(bool(o) for o, _ in res)}/4')
        return 0 if all(o for o, _ in res) and not t else 1
    if len(argv) != 1:
        print(__doc__)
        return 2
    info = json.load(open(os.path.join(argv[0], 'info.json'), encoding='utf-8'))
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(argv[0], 'video.mp4')],
                       capture_output=True, text=True)
    sec = float(r.stdout) if r.stdout.strip() else None
    p = problems(argv[0], info, sec)
    if isinstance(info.get('hook'), dict):
        pts, fix, _ = score(info, sec, earlier_lines(argv[0], info))
        print(f'hook {pts}/10' + ''.join('\n  FIX ' + m for m in fix))
    print('\n'.join(p) or 'HOOK OK')
    return 1 if p else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
