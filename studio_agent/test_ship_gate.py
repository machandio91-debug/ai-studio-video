"""python studio_agent/test_ship_gate.py : the SHIP / FIX / KILL gate and the reviewer facts (no network)."""
import os, sys
from datetime import datetime, timezone
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ship_gate as g, reviewer_facts as r

ok = {k: f'PASS: seen in the finished video, {k}' for k in {**g.GATES, **g.LONG}}
short = {'channel': 'scalescope', 'gate': ok}
assert g.problems(short, 25) == []
assert g.problems({'channel': 'x'}, 25) and g.problems({'facebook_page': '1'}, 25)          # missing gate
assert g.problems({'facebook_page': '4'}, 25) == []                                        # Page 4 = the YouTube Short
fail = lambda *ks: {**ok, **{k: f'FAIL: change the first shot of {k}' for k in ks}}
assert 'verdict FIX' in g.problems({'gate': fail('cover')}, 25)[0]
assert 'verdict KILL' in g.problems({'gate': fail('cover', 'click')}, 25)[0]
assert 'verdict FIX' in g.problems({'gate': fail('cover', 'payoff')}, 600)[0]
assert 'verdict KILL' in g.problems({'gate': fail('cover', 'payoff', 'click')}, 600)[0]
assert len(g.problems({'gate': {k: ok[k] for k in g.GATES}}, 600)) == 1                    # a Long needs one more
assert g.problems({'gate': {**ok, 'click': 'PASS: good'}}, 25)                             # empty reason
assert g.problems({'gate': {k: 'PASS: it all looks fine' for k in ok}}, 25)                # one reason pasted everywhere

vid = lambda i, priv, views: {'id': f'v{i}', 'status': {'privacyStatus': priv}, 'contentDetails': {'duration': 'PT25S'},
    'snippet': {'title': f'How Big Is Number {i}?', 'publishedAt': f'2026-12-{i:02d}T10:00:00Z', 'description': f'Video {i}\nThe same long line every time'},
    'statistics': {'viewCount': str(views)}}
vids = [vid(1, 'public', 90), vid(2, 'private', 999), vid(3, 'public', 5), vid(4, 'public', 7)]
new, top, total = r.pick(vids)
assert [v['id'] for v in new] == ['v4', 'v3', 'v1'] and top[0]['id'] == 'v1' and total == 3
ch = {'snippet': {'title': 'T', 'publishedAt': '2026-11-01T00:00:00Z', 'description': 'About us'}, 'statistics': {}}
md = r.report('t', ch, vids, datetime(2026, 12, 29, tzinfo=timezone.utc))
assert '"how big" x3' in md and '0:25 x3' in md and '3 of 3: The same long line' in md and 'v2' not in md
print('OK')
