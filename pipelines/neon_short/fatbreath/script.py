# Topic: sweat is not fat; most burned fat leaves the body as breathed-out carbon dioxide.
# Sources: Meerman & Brown, BMJ 2014 (calculation: of 10 kg fat fully oxidised, 8.4 kg leaves as CO2, 1.6 kg becomes water;
#          breathing more than you need is hyperventilation, not fat loss)
#          Cleveland Clinic, does sweating burn calories (sweat weight is water, returns when you rehydrate)
MUSIC = 'ambient'
SCENES = [
    ('hook', 'red', ["Your sweat isn't your fat melting."]),
    ('scale', 'red', ["That's water. Drink, and the weight comes back."]),
    ('lungs', 'white', ["So where does fat go?", "You breathe it out."]),
    ('dots', 'white', ["By one calculation, eighty-four percent of burned fat leaves as carbon dioxide.", "The rest becomes water."]),
    ('pant', 'red', ["Breathing harder won't help."]),
    ('fix', 'green', ["Moving more does. Cycle, dance, or take the stairs."]),
    ('loop', 'red', ["And next time, remember..."]),
]
SFX = [('hook', 0.0, 'boom'), ('hook', 1.1, 'buzz'), ('scale', 0.0, 'whoosh'), ('scale', 1.6, 'tick'), ('lungs', 0.0, 'whoosh'), ('lungs', 1.5, 'whoosh'),
       ('dots', 0.0, 'tick'), ('dots', 1.6, 'whoosh'), ('pant', 0.4, 'buzz'), ('fix', 0.0, 'chime'), ('loop', 0.0, 'whoosh')]
