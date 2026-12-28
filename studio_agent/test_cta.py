"""python studio_agent/test_cta.py : rules of the Subscribe / Follow line and the preflight + desert hookups."""
import json, os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path[:0] = [HERE, os.path.join(ROOT, '.claude/skills/video-automation/scripts')]
import cta, preflight

assert cta.problems(None) and cta.problems('  ')                       # missing
assert cta.problems('button only', ['button only']) == []              # may repeat
assert cta.problems('Follow for more strange science.') == []
assert cta.problems('Follow for more  strange science.', ['follow for more strange science.'])   # repeat, any case / spaces
assert cta.problems(' '.join(['word'] * 15))                           # too long
for kind in ('subscribe', 'follow'):
    assert os.path.getsize(os.path.join(cta.ASSETS, f'{kind}.webm')) > 10000
try:
    cta.command('a', 'b', 'follow', (1080, 1920, 5.0), at=9); raise AssertionError('at past the end must stop')
except SystemExit:
    pass

old = preflight.ROOT
with tempfile.TemporaryDirectory() as d:                               # only the same Page counts, the folder itself never
    preflight.ROOT = d
    for name, page, line in (('a', '1', 'Line A.'), ('b', '2', 'Line B.'), ('c', '1', 'Line C.')):
        os.makedirs(f'{d}/ready/{name}'); json.dump({'facebook_page': page, 'cta': line}, open(f'{d}/ready/{name}/info.json', 'w'))
    assert preflight.earlier_cta(f'{d}/ready/c', {'facebook_page': '1'}) == ['Line A.']
preflight.ROOT = old

jobs = json.load(open(os.path.join(ROOT, 'desert_daily/jobs.json')))['jobs']
lines = [j['cta'] for j in jobs if j.get('cta')]
assert len(lines) == len(set(lines)) and all(cta.problems(x) == [] for x in lines)
assert all('comment' not in j['lines'][-1].lower() for j in jobs if j.get('cta'))   # one ask per video
print('OK')
