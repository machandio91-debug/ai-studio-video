# Topic: 10,000 steps came from a product name; ~7,000 is where the evidence is.
# Sources: Ding et al., Lancet Public Health 2025 (7,000 vs 2,000 steps: HR 0.53, 47% lower all-cause mortality, 14 studies, moderate certainty)
#          Quartz 2015, qz.com/421326 (origin: Yamasa "Manpo-kei" = 10,000-step meter, 1965)
#          Tudor-Locke et al., Br J Sports Med 2018 (about 100 steps a minute = moderate walk -> 10 min ~ 1,000 steps)
MUSIC = 'tension'
# (key, colour of the beat, [sentences])
SCENES = [
    ('hook', 'red', ["Stop chasing ten thousand steps."]),
    ('box', 'red', ["That number came from the name of a Japanese step counter, sold in nineteen sixty-five."]),
    ('curve', 'white', ["The science? Around seven thousand steps a day was linked to a forty-seven percent lower risk of early death, compared with two thousand."]),
    ('walk', 'green', ["Not there yet? Take a ten minute walk after lunch.", "That's about a thousand steps."]),
    ('loop', 'green', ["Small walks add up. So..."]),
]
# (scene key, seconds from scene start, sound)
SFX = [('hook', 0.0, 'boom'), ('hook', 1.2, 'buzz'), ('box', 0.0, 'whoosh'), ('box', 2.4, 'tick'), ('curve', 0.0, 'whoosh'),
       ('curve', 4.2, 'chime'), ('walk', 0.0, 'whoosh'), ('walk', 3.6, 'chime'), ('loop', 0.0, 'whoosh')]
