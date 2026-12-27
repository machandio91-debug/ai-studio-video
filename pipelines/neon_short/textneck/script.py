# Topic: how heavy the head gets for the neck when you look down at a phone.
# Sources: Hansraj, Surgical Technology International 2014 (computer model: 10-12 lb neutral, 40 lb at 30 deg, 60 lb at 60 deg)
#          Text neck and neck pain: Spine 2021 (no association) vs meta-analysis 2025 (heavy phone use linked to neck pain) = mixed
#          Mayo Clinic (hold small screens at eye level), Harvard Health (break every 15 minutes)
MUSIC = 'lofi'
SCENES = [
    ('hook', 'red', ["Your neck could be holding sixty pounds."]),
    ('tilt', 'red', ["An adult head weighs about ten to twelve pounds.", "Tilt it thirty degrees, and a computer model says forty.", "Sixty degrees? Sixty pounds."]),
    ('truth', 'white', ["That's load, not proven damage.", "But the fix is easy."]),
    ('fix', 'green', ["Lift the phone to eye level.", "And take a break every fifteen minutes."]),
    ('loop', 'red', ["Right now, how low is your head?"]),
]
SFX = [('hook', 0.0, 'boom'), ('hook', 1.2, 'buzz'), ('tilt', 0.0, 'whoosh'), ('tilt', 3.2, 'tick'), ('tilt', 6.6, 'buzz'),
       ('truth', 0.0, 'whoosh'), ('fix', 0.0, 'whoosh'), ('fix', 1.2, 'chime'), ('fix', 3.0, 'tick'), ('loop', 0.0, 'whoosh')]
