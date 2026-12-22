# Short: 5 Steps to the Edge of a Flat Earth. Teaser for Long #15 "What If Earth Suddenly Turned Flat? The First 2 Hours"
# (20 Dec). Original script. Numbers from pipelines/flat_long/disc.py (numeric gravity of Earth's mass and volume pressed
# into a disc 40,000 km wide, ~862 km thick):
# - Gravity at the centre 1.95 m/s^2 = 0.2 g -> 70 kg feels like ~14 kg.
# - Air: same air mass over the disc's top face at 0.2 g -> ~8 kPa = 8 % of today's pressure (like ~18 km altitude).
# - Gravity tilts toward the centre: 16 deg halfway out, ~42 deg at 90 % -> flat ground feels like a slope.
# - Oceans settle around the centre: a sea roughly 100 km deep at the pole (rough estimate).
# - At the rim gravity (~0.3 g) points sideways into the disc -> the 862 km wall feels like floor; you can't fall off.
# Sources: NASA Earth fact sheet; Newton's law of gravity (our calculation); Armstrong limit.
SCENES = [
 ('hook', 'GO', "Earth just turned flat. Walk to the edge."),
 ('one', '1', "One. At the North Pole, gravity drops to one fifth. Seventy kilos feels like fourteen."),
 ('two', '2', "Two. The air weighs five times less. Only eight percent pressure. Without a suit, you pass out."),
 ('three', '3', "Three. Walk south, and the flat ground feels like a hill. Sixteen degrees halfway. Forty near the rim."),
 ('four', '4', "Four. Every ocean flows backward, to the middle, into a sea about a hundred kilometers deep."),
 ('twist', '5', "Five. At the edge, gravity points sideways, into the disc. You can't fall off. You just walk down the wall."),
 ('end', 'PICK', "North Pole sea, or walk over the edge? A or B? Earth just turned flat."),
]
