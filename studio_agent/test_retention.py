"""python studio_agent/test_retention.py : offline test with made-up curves and a fake YouTube."""
import os, sys, tempfile
from datetime import datetime, timezone
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import retention as r

line = [(i * 0.3, 1.0 - 0.002 * i) for i in range(1, 101)]                         # 30 s, slow slide
assert r.drops(line, 30) == [] and r.bumps(line, 30) is None
cliff = [(t, v if t < 12 else v - 0.25) for t, v in line]
d = r.drops(cliff, 30)
assert len(d) == 1 and d[0][1] < 12 <= d[0][2] + 0.31, d
bump = [(t, v + (0.2 if 15 < t < 18 else 0)) for t, v in line]
assert r.bumps(bump, 30)[1] < 15.4
srt = '1\n00:00:00,000 --> 00:00:02,500\nHello there\n\n2\n00:00:11,000 --> 00:00:13,000\nThe boring\npart\n'
L = r.parse_srt(srt)
assert L == [[0.0, 2.5, 'Hello there'], [11.0, 13.0, 'The boring part']]
assert 'boring' in r.said(L, d[0][1], d[0][2]) and 'mp4' in r.said(L, 20, 22)
assert r.seconds('PT1M5S') == 65

class Fake:
    def _auth(self, extra=None): return {}
vid = lambda i, n: {'id': i, 'snippet': {'title': 'T ' + i, 'publishedAt': '2026-12-20T00:00:00Z'}, 'statistics': {'viewCount': str(n)},
                    'status': {'privacyStatus': 'public'}, 'contentDetails': {'duration': 'PT30S'}}
r.fetch = lambda yt, n=15: ({'snippet': {'customUrl': '@x'}}, [vid('big', 500), vid('tiny', 4)])
r.words = lambda yt, v, budget: L
def fake(yt, **q):
    if q['dimensions'] == 'video':
        return [{'video': 'big', 'views': 500, 'engagedViews': 250, 'averageViewDuration': 20, 'averageViewPercentage': 66.6}]
    return [{'elapsedVideoTimeRatio': t / 30, 'audienceWatchRatio': v} for t, v in cliff] if 'big' in q['filters'] else []
r.report = fake
md = r.check(Fake(), 'x', datetime(2026, 12, 29, tzinfo=timezone.utc))
assert '| 67% | 50% |' in md and r.stayed({'views': 10, 'engagedViews': 5}, 600) is None and 'The boring part' in md and 'No curve yet' in md, md
assert r.said(None, 1, 2).startswith('(words come') and r.said([[0, 3, 'a [music]'], [1, 4, 'b']], 1.5, 3) == '"b"'
import importlib; importlib.reload(r)
for body, want in ((b'{"error":{"message":"Request had insufficient authentication scopes."}}', 'new token'),
                   (b'YouTube Analytics API has not been used in project 1 before or it is disabled', 'switched on')):
    r._req = lambda *a, **k: (403, {}, body)
    try: r.report(Fake(), dimensions='video'); raise SystemExit('no error')
    except r.NoAccess as e: assert want in str(e), e
print('test_retention OK')
