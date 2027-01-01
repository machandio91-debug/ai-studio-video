# Topic: knuckle cracking and arthritis.
# Sources: deWeber 2011 J Am Board Fam Med (215 people with hand X-rays: 18.1% vs 21.5% osteoarthritis, no link); Unger 1998 Arthritis Rheum letter
# (left hand cracked at least twice a day for 50 years, about 36,500 cracks, no arthritis in either hand, one person);
# Kawchuk 2015 PLoS One (MRI: gas cavity forms; about 20 minutes before the joint can crack again); Harvard Health.
MUSIC = 'lofi'
SCENES = [
    ('hook', 'red', ["Is cracking your knuckles bad for you?"]),
    ('bubble', 'white', ["That pop comes from a gas bubble, not your bones."]),
    ('mom', 'red', ["One doctor's mother said it would give him arthritis."]),
    ('fifty', 'white', ["So he cracked only his left hand, for fifty years.", "Both hands ended up the same. No arthritis."]),
    ('xray', 'white', ["A study of over two hundred people found no link either.", "Pain or swelling is different. Get that checked."]),
    ('cta', 'green', ["Your next pop needs about twenty minutes. Subscribe while you wait."]),
]
SFX = [('hook', 0.3, 'tick'), ('hook', 0.32, 'boom'), ('hook', 0.75, 'tick'), ('hook', 1.2, 'tick'), ('hook', 1.22, 'boom'), ('hook', 1.65, 'tick'),
       ('bubble', 0.0, 'whoosh'), ('bubble', 0.9, 'tick'), ('bubble', 0.92, 'boom'), ('mom', 0.0, 'buzz'), ('fifty', 0.0, 'whoosh')] + \
      [('fifty', 0.4 + i * 0.3, 'tick') for i in range(8)] + [('fifty', 2.9, 'chime'), ('xray', 0.0, 'whoosh'), ('cta', 0.0, 'chime')]
