"""Story check for EVERY channel and Page (owner, 1 Jan 2027: "han laga do"). Runs inside preflight.py before every upload. Guide: docs/STORY.md

The hook keeps viewers for 3 seconds. This looks at what comes after it: is something at stake, does a new thing start before the old one is finished, does it turn once,
and does the end close the circle. Built on our own retention curves (research/hooks/2027-01-01_story.md). It is a minimum, never a promise of views.

info.json needs (write what the finished video really does):
  "story": {"stake": "<who it happens to and what can be lost, won or found out; only what is true>",
            "turns": [{"at": 4.5, "new": "<the new thing that starts at that second>"},
                      {"at": 11, "new": "<...>", "but": true}],      "but": true = the turn where the viewer's guess is wrong
            "end": "<how the last line or picture meets the first one again>"}

  python studio_agent/story_score.py ready/<folder>            # check one folder
  python studio_agent/story_score.py --timeline <timeline.json>  # while writing: what is said in seconds 4 to 9
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DROP = (4, 9)          # 25 of our 26 measured Shorts lose viewers here
GAP_SHORT, GAP_LONG = 9, 75
# Starting the story again right after the hook: "Rewind" 56 points lost, "Day one" 47, "Minute one" 40, "So where does fat go" 42, "So, how loud" 35
RESTART = re.compile(r"^(rewind|day one|day 1|week one|month one|year one|hour one|minute one|minute 1|second one|age one|step one|level one|first of all|but first|"
                     r"let'?s (go back|start|rewind)|to understand|it all started)\b", re.I)
ASK_AGAIN = re.compile(r"^so,? (how|what|where|why|when)\b", re.I)      # fine as second line (before 4.5 s), too late after it
# Explaining instead of going on: a hint only, some of these lines are fine
EXPLAIN = re.compile(r"^(it was|it is|it'?s (in|a|an|the|called)|this is (called|because)|that'?s because|deep (below|inside)|each|normally|usually|an? \w+ (is|are|has|have|weighs)\b)", re.I)
FEAR = re.compile(r"silent killer|before it'?s too late|you('re| are| will|'ll) (going to )?die (if|unless)|doctors? (hate|hide|won'?t)|cures?\b|detox|miracle", re.I)


def words(s):
    return re.findall(r"[\w'’-]+", s or '')


def num(x):
    return float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else None


def sentences(path):
    """[(second, text)] from our timeline.json."""
    with open(path, encoding='utf-8') as f:
        return [(sc['start'] + s['start'], s['text'].strip()) for sc in json.load(f) for s in sc.get('sents', [])]


def timeline_of(folder, info):
    name = os.path.basename(os.path.normpath(folder))
    tl = info.get('timeline')
    for p in ([tl] if isinstance(tl, str) else []) + [f'reels/{name}/timeline.json', f'remotion/public/{name}/timeline.json']:
        if os.path.isfile(os.path.join(ROOT, p)):
            return os.path.join(ROOT, p)
    return None


def drop_lines(sents):
    """(blocking, notes) for the sentences that start in the seconds where we lose viewers."""
    bad, notes = [], []
    for t, s in sents:
        if DROP[0] - 1 <= t <= DROP[1]:
            if RESTART.match(s) or (t >= 4.5 and ASK_AGAIN.match(s)):
                bad.append(f'{t:.0f} s "{s[:60]}" starts the story again right after the hook: go straight to the next thing that happens')
            elif EXPLAIN.match(s):
                notes.append(f'note: {t:.0f} s "{s[:60]}" explains. Show the next thing first and explain it while it happens, if you can')
    return bad, notes


def check(story, seconds=None, is_long=False):
    """What is missing, from info["story"] alone."""
    out, gap = [], GAP_LONG if is_long else GAP_SHORT
    stake, end = str(story.get('stake') or ''), str(story.get('end') or '')
    if len(words(stake)) < 6:
        out.append('stake: who does it happen to, and what can be lost, won or found out? (6+ words)')
    if FEAR.search(stake):
        out.append(f'stake uses fear or a false promise ("{FEAR.search(stake)[0]}"): never')
    raw = story.get('turns') if isinstance(story.get('turns'), list) else []
    turns = sorted(((num(t.get('at')), t) for t in raw if isinstance(t, dict) and num(t.get('at')) is not None and len(words(str(t.get('new') or ''))) >= 3), key=lambda x: x[0])
    if len(turns) < 2:
        return out + ['turns: at least 2 with "at" (second) and "new" (3+ words)'] + ([] if len(words(end)) >= 5 else ['end: how does it meet the start again? (5+ words)'])
    at = [t for t, _ in turns]
    first = 30 if is_long else 7
    if not any((10 if is_long else 3) <= t <= first for t in at):
        out.append(f'turns: a new thing must start {"between second 10 and 30" if is_long else "between second 3 and 7"}, that is where viewers leave')
    marks = [0] + at + ([max(at[-1], seconds - 3)] if seconds else [])      # the last 3 s belong to the Subscribe / Follow button
    a, b = max(zip(marks, marks[1:]), key=lambda p: p[1] - p[0])
    if b - a > gap:
        out.append(f'turns: nothing new for {b - a:.0f} s (second {a:.0f} to {b:.0f}), at most {gap}: start the next thing before the old one is over')
    if seconds and at[-1] > seconds:
        out.append('turns: one is later than the end of the video')
    if not any(t.get('but') is True for _, t in turns):
        out.append('turns: mark the one where the viewer\'s guess is wrong with "but": true. None? Then the video only lists facts')
    if len(words(end)) < 5:
        out.append('end: how does the last line or picture meet the first one again? (5+ words)')
    return out


def problems(folder, info, seconds=None):
    """Blocking problems (empty = OK). Page 4 posts the finished YouTube Short, which was checked there."""
    if str(info.get('facebook_page')) == '4' or info.get('video_id') or info.get('comments') or info.get('watermark'):
        return []
    if not isinstance(info.get('story'), dict):
        return ['info.json needs "story": {"stake", "turns": [{"at", "new", "but"}], "end"} (docs/STORY.md)']
    is_long = info.get('format') == 'long' or (info.get('format') is None and (seconds or 0) >= 60 and 'facebook_page' not in info)
    out, tl = ['story: ' + p for p in check(info['story'], seconds, is_long)], timeline_of(folder, info)
    if tl and not is_long:
        try:
            bad, notes = drop_lines(sentences(tl))
        except (ValueError, KeyError, TypeError, AttributeError) as e:
            print(f'note: story check could not read {tl} ({type(e).__name__})')
            return out
        out += ['story: ' + b for b in bad]
        for n in notes:
            print(n)
    return out


def main(argv):
    if argv[:1] == ['--timeline'] and len(argv) == 2:
        sents = sentences(argv[1])
        for t, s in sents:
            if DROP[0] - 1 <= t <= DROP[1]:
                print(f'  {t:4.1f} s  {s}')
        bad, notes = drop_lines(sents)
        print('\n'.join(bad + notes) or 'seconds 4 to 9: OK')
        return 1 if bad else 0
    if len(argv) != 1 or argv[0].startswith('-'):
        print(__doc__)
        return 2
    with open(os.path.join(argv[0], 'info.json'), encoding='utf-8') as f:
        info = json.load(f)
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(argv[0], 'video.mp4')], capture_output=True, text=True)
    p = problems(argv[0], info, float(r.stdout) if r.stdout.strip() else None)
    print('\n'.join(p) or 'STORY OK')
    return 1 if p else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
