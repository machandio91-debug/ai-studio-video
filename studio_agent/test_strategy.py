"""python studio_agent/test_strategy.py : rules of the million-view topic test."""
import strategy

ok = {'passes': ['you', 'extreme', 'demand'], 'proof': 'https://youtu.be/x'}
assert strategy.problems(ok) == []
assert strategy.problems({'passes': ['you', 'picture', 'science']}) == []
assert strategy.problems(None) and strategy.problems({}) and strategy.problems({'passes': 'you'})
assert strategy.problems({'passes': ['you', 'you', 'science']})          # a repeat counts once
assert strategy.problems({'passes': ['you', 'extreme', 'viral']})        # unknown test
assert strategy.problems({'passes': ['you', 'extreme', 'demand']})       # demand without a link
print('strategy OK')
