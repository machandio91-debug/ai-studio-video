# Short #20: You Fell Through Earth for 38 Minutes. Original script (physics "gravity tunnel" thought experiment).
# Rules of the experiment (no air said in scene one; pole to pole shown on screen + description): tunnel pole to pole (so Earth's spin doesn't push you into the wall), no air inside.
# Numbers:
# - Uniform-density Earth: one-way trip = pi*sqrt(R/g) = 42.2 min, top speed sqrt(gR) = 7.9 km/s (~28,400 km/h) at the centre.
# - Real (layered, dense core) Earth: one-way ~38 min (Klotz 2015, Am. J. Phys. 83, 231 "The gravity tunnel in a
#   non-uniform Earth"); top speed is higher than the uniform case -> narration says "more than twenty-eight thousand".
# - Minute 1: ~g for 60 s -> ~590 m/s = ~2,100 km/h, ~18 km down (near-surface gravity ~constant).
# - Minute 10 (uniform model): ~1,700 km down, ~19,000 km/h. Mantle at ~1,700 km is roughly 2,000 C (hedged "around").
# - Centre: gravity = 0 (mass pulls equally from all sides) -> weightless. Inner core ~5,200 C, close to the Sun's
#   surface (~5,500 C). Pressure ~360 GPa = ~3.6 million atmospheres.
# - Symmetric motion: you arrive at the far surface with zero speed, then fall back (simple harmonic motion) -> forever without air.
# Sources: Klotz (2015) Am. J. Phys. (arXiv 1308.1342); NASA Earth fact sheet; core temperature estimates 5,200-6,000 C (Live Science).
#
# HOOK A (H3 COUNTDOWN): "You jump into a hole through Earth. Thirty-eight minutes to the other side. But you never touch the bottom. There isn't one."
# HOOK B (H2 IMPOSSIBLE NUMBER): "You're falling at twenty-eight thousand kilometers per hour. And you weigh nothing. You're at the center of Earth."
# HOOK C (H5 WRONG ANSWER): "Everyone thinks you'd burn up. You wouldn't even get there."
SCENES = [
 ('hook', '38:00', "You jump into a hole through the whole Earth. Thirty-eight minutes to the other side. But you never land."),
 ('one', '1 MIN', "Minute one. No air, so nothing slows you. Two thousand kilometers per hour."),
 ('two', '10 MIN', "Minute ten. About seventeen hundred kilometers down. The walls glow orange. Around two thousand degrees."),
 ('three', '19 MIN', "Minute nineteen. The center. More than twenty-eight thousand kilometers per hour. And you weigh nothing."),
 ('four', '30 MIN', "Minute thirty. Gravity pulls you back now. You slow down."),
 ('twist', '38 MIN', "Minute thirty-eight. You reach the other side, and stop. Grab the edge, or you fall all the way back. Forever."),
 ('end', 'PICK', "Grab the edge, or fall forever? A or B? You jump into a hole through the whole Earth."),
]
