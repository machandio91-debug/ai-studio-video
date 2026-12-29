"""Million-view topic test (owner, 29 Dec 2026): every NEW video must pass at least 3 of 5. Runs inside preflight.py.

info.json: "strategy": {"passes": ["you", "extreme", "picture", "science", "demand"], "proof": "<link of the 1M+ video>"}
List only what is true for this video. "proof" is needed only when "demand" is listed. Rules: CLAUDE.md "Million-view strategy".
"""
TESTS = {
    'you': 'the viewer is in the story',
    'extreme': 'biggest / deadliest / fastest / a world without X',
    'picture': 'one picture explains it',
    'science': 'real, checked facts with sources',
    'demand': 'a 1M+ view video in our niche proves people want it',
}
NEED = 3


def problems(strategy):
    if not isinstance(strategy, dict) or not isinstance(strategy.get('passes'), list):
        return ['info.json needs "strategy": {"passes": [3 or more of ' + ', '.join(TESTS) + '], "proof": "<link>"} (studio_agent/strategy.py)']
    out, passes = [], strategy['passes']
    bad = [str(p) for p in passes if p not in TESTS]
    if bad:
        out.append('strategy: unknown test ' + ', '.join(bad) + ' (use ' + ', '.join(TESTS) + ')')
    good = {p for p in passes if isinstance(p, str) and p in TESTS}
    if len(good) < NEED:
        out.append(f'strategy: topic passes {len(good)} of 5, needs {NEED}: pick a stronger topic')
    if 'demand' in good and not str(strategy.get('proof') or '').startswith('http'):
        out.append('strategy: "demand" needs "proof": the link of the 1M+ video')
    return out
