# Topic: we blink far less while looking at a phone. Viewer test: count your own blinks until "Stop".
# Sources: Chidi-Egboka, Jalbert, Golebiowski, Eye 2023;37:1342 (36 children 6-15: 20.8 blinks/min in conversation, 8.9 within the first minute of a
#          smartphone game; dry eye symptoms worse after one hour, tear film measures unchanged)
#          American Academy of Ophthalmology: 20-20-20 rule (every 20 min, about 20 feet away, 20 s) as a rule of thumb
MUSIC = 'tension'
SCENES = [
    ('hook', 'red', ["Count your blinks until I say stop."]),
    ('talk', 'white', ["Kids in one study blinked twenty-one times a minute while talking."]),
    ('game', 'red', ["One minute into a phone game? Nine."]),
    ('dry', 'red', ["Fewer blinks can leave your eyes feeling dry."]),
    ('fix', 'green', ["So every twenty minutes, look far away for twenty seconds."]),
    ('stop', 'red', ["Stop! Five is talking pace. Two is phone pace."]),
    ('cta', 'green', ["Subscribe before your next blink."]),
]
SFX = [('hook', 0.0, 'boom'), ('hook', 0.9, 'tick'), ('talk', 0.0, 'whoosh'), ('talk', 1.6, 'tick'), ('talk', 2.0, 'tick'), ('talk', 2.4, 'tick'),
       ('game', 0.0, 'whoosh'), ('game', 1.75, 'buzz'), ('dry', 0.0, 'whoosh'), ('fix', 0.0, 'chime'), ('fix', 1.6, 'whoosh'),
       ('stop', 0.0, 'boom'), ('stop', 0.9, 'tick'), ('stop', 2.2, 'tick'), ('cta', 0.0, 'whoosh'), ('cta', 1.3, 'tick')]
