# Short: What If the Moon Came 20x Closer? Teaser for the long video
# "What If the Moon Fell Toward Earth and Couldn't Stop?" (17 Dec). Original script.
# Facts as in pipelines/moonfall_long/script.py, from d0 = 384,400 km: tidal pull ~ (d0/d)^3, width ~ d0/d,
# full-moon brightness ~ (d0/d)^2. 200,000 km: width x1.9, tides x7.1. 100,000 km: light x14.8, tides x57.
# 42,164 km = synchronous orbit (period = 1 sidereal day): the Moon hangs over one spot, the tidal bulges stop moving.
# 25,000 km: orbital period ~10.9 h < Earth's day -> it rises in the WEST (like Phobos at Mars).
# Fluid Roche limit ~2.44 R_E (rho_E/rho_M)^(1/3) ~ 18,400 km -> torn into a ring; 384,400 / 18,400 = 20.9x closer.
SCENES = [
 ('hook', '384,400 KM', "The Moon is falling toward you. It can't stop."),
 ('half', '200,000 KM', "Two hundred thousand kilometres. Twice as close, twice as wide, and tides seven times stronger."),
 ('hundred', '100,000 KM', "One hundred thousand. A full moon fifteen times brighter. You can read a book at midnight."),
 ('sync', '42,164 KM', "Forty two thousand. The Moon now hangs over one spot, and the tides freeze in place."),
 ('west', '25,000 KM', "Twenty five thousand. It now orbits faster than Earth spins, so it rises in the west."),
 ('twist', '18,400 KM', "Eighteen thousand four hundred. Earth's pull tears the Moon apart, into a giant ring."),
 ('end', 'YOUR PICK', "Would you live under the ring, or by the frozen tide? Comment A or B."),
]
