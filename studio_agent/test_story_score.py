"""python studio_agent/test_story_score.py : rules of the story check."""
import copy, json, os, sys, tempfile
import story_score as S

good = {'stake': 'you fall for 38 minutes and may never reach the other side',
        'turns': [{'at': 5, 'new': 'the walls glow red'}, {'at': 12, 'new': 'you weigh nothing here', 'but': True}, {'at': 20, 'new': 'gravity pulls you back'}],
        'end': 'you are back at the hole you jumped into'}


def without(**kw):
    s = copy.deepcopy(good); s.update(kw); return s


def says(sents):
    return S.drop_lines(sents)


tests = [
    ('a good story passes', S.check(good, 28) == []),
    ('no stake', any('stake' in p for p in S.check(without(stake='fun'), 28))),
    ('fear is never allowed', any('fear' in p for p in S.check(without(stake='this silent killer is in your kitchen right now'), 28))),
    ('nothing new where viewers leave', any('3 and 7' in p for p in S.check(without(turns=[{'at': 9, 'new': 'the walls glow red', 'but': True}, {'at': 17, 'new': 'you weigh nothing'}]), 24))),
    ('a long quiet part', any('nothing new for' in p for p in S.check(good, 40))),
    ('the button at the end is no gap', S.check(good, 32) == []),
    ('no turn that surprises', any('"but"' in p for p in S.check(without(turns=[{'at': 5, 'new': 'the walls glow red'}, {'at': 12, 'new': 'you weigh nothing here'}]), 20))),
    ('turn after the end', any('later than the end' in p for p in S.check(good, 15))),
    ('end must meet the start', any(p.startswith('end') for p in S.check(without(end='bye'), 28))),
    ('broken values do not crash', len(S.check({'turns': 'x', 'stake': None, 'end': 5}, 20)) >= 3 and len(S.check({'turns': [1, {'at': True, 'new': 'a b c'}]}, None)) >= 3),
    ('a long has its own limits', S.check(without(turns=[{'at': 20, 'new': 'the walls glow red'}, {'at': 80, 'new': 'you weigh nothing here', 'but': True}]), 140, True) == []),
    ('Rewind after the hook', says([(0, 'You are dying.'), (5, 'Rewind.')])[0]),
    ('Day one after the hook', says([(6, 'Day one, fluid rushes up.')])[0]),
    ('the question again at 5 s', says([(5, 'So where does fat go?')])[0]),
    ('a question as second line is fine', not says([(3.2, 'So where does it keep the rest?')])[0]),
    ('going on is fine', says([(5, 'On Mars, the same jump goes over 1 m high.')]) == ([], [])),
    ('explaining is only a hint', says([(5, "It was a black hole, smaller than an atom.")])[0] == [] and says([(5, "It was a black hole, smaller than an atom.")])[1]),
    ('the same words later are fine', says([(20, 'Day one.')]) == ([], [])),
    ('Page 4 is exempt', S.problems('ready/x', {'facebook_page': '4'}, 20) == []),
    ('missing story stops', S.problems('ready/x', {'channel': 'neonpulse2d'}, 20) != []),
]
with tempfile.TemporaryDirectory() as d:
    p = os.path.join(d, 'timeline.json')
    with open(p, 'w') as f:
        json.dump([{'start': 0, 'sents': [{'text': 'Hi.', 'start': 0.1, 'end': 1}]}, {'start': 5, 'sents': [{'text': 'Rewind.', 'start': 0.2, 'end': 1}]}], f)
    got = S.problems(d, {'channel': 'neonpulse2d', 'timeline': p, 'story': good}, 28)
    tests.append(('the timeline is read', len(got) == 1 and 'Rewind' in got[0]))
bad = [n for n, ok in tests if not ok]
print('\n'.join('FAIL ' + n for n in bad) or f'ALL {len(tests)} TESTS PASSED')
sys.exit(1 if bad else 0)
