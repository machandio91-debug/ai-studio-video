"""SHIP / FIX / KILL: one honest look at a finished video before it is uploaded (owner, 29 Dec 2026). Runs inside preflight.py.

Idea from ravsau/youtuber-skills "youtube-virality-gate" (MIT, (c) 2026 CloudYeti), rewritten for our channels and Pages.
It cannot promise views: it stops a video whose weak spot we can already see.

info.json needs:  "gate": {"click": "PASS: <what we saw>", "cover": "FAIL: <what to change>", ...}
Answer after WATCHING the finished mp4 and the cover, not from the script. A FAIL names the exact change.
Every gate PASS = SHIP. Short / Reel: 1 FAIL = FIX, 2 or more = KILL. Long: 1-2 FAIL = FIX, 3 or more = KILL.
FIX = change it, look again, answer again. KILL = no small repair helps: new idea or no video today.

  python studio_agent/ship_gate.py ready/<folder>      # the verdict of one folder
"""
import json, os, subprocess, sys

GATES = {'click': 'the title opens a question or shows a clear gain / danger, and is true',
         'cover': 'the cover or first frame shows something the title does not already say',
         'opening': 'the main thing is on screen and moving at once (Short / Reel: second 1, Long: 5 s), no greeting or title card',
         'promise': 'the video really delivers what the title and cover promise',
         'only us': 'something 50 other channels do not have: our own drawing, own calculation, own test or own angle'}
LONG = {'payoff': 'a small answer or surprise at least every 60-90 seconds, and the stakes keep rising'}


def verdict(fails, is_long):
    return 'SHIP' if not fails else 'KILL' if fails >= (3 if is_long else 2) else 'FIX'


def problems(info, seconds=None):
    """Blocking problems (empty = SHIP). Page 4 posts the finished YouTube Short, which had its own gate."""
    if str(info.get('facebook_page')) == '4':
        return []
    is_long = info.get('format') == 'long' or (info.get('format') is None and (seconds or 0) >= 60 and 'facebook_page' not in info)
    need = {**GATES, **LONG} if is_long else GATES
    gate = info.get('gate')
    if not isinstance(gate, dict):
        return ['watch the finished video once, then add "gate" to info.json (studio_agent/ship_gate.py), one "PASS: <what you saw>" '
                'or "FAIL: <exact change>" each: ' + '; '.join(f'"{k}" = {v}' for k, v in need.items())]
    out, fails = [], []
    for k, what in need.items():
        mark, _, why = str(gate.get(k, '')).partition(':')
        mark = mark.strip().upper()
        if mark not in ('PASS', 'FAIL') or len(why.split()) < 4:
            out.append(f'gate "{k}" needs "PASS: ..." or "FAIL: ..." with a real reason of 4+ words ({what})')
        elif mark == 'FAIL':
            fails.append(f'"{k}": {why.strip()}')
    reasons = [str(gate[k]).partition(':')[2].strip().lower() for k in need if k in gate]
    if not out and len(set(reasons)) < len(reasons):
        out.append('two gates have the same reason: look at each one on its own')
    if fails:
        out.append(f'gate verdict {verdict(len(fails), is_long)}: ' + ' | '.join(fails))
    return out


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    d = sys.argv[1]
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(d, 'video.mp4')],
                       capture_output=True, text=True)
    p = problems(json.load(open(os.path.join(d, 'info.json'), encoding='utf-8')), float(r.stdout) if r.stdout.strip() else None)
    print('\n'.join(p) or 'SHIP')
    sys.exit(bool(p))
