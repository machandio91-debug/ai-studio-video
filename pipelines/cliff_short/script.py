# Short #22: You Fall Off a Cliff for 12 Minutes. Original script (Verona Rupes on Miranda, moon of Uranus).
# Facts (checked 21 Dec 2026):
# - Verona Rupes: tallest known cliff in the solar system, about 20 km (NASA APOD 2011 + 2016). Older estimates 5-10 km,
#   later 5-15 km after correcting Voyager 2's oblique view (Wikipedia) -> narration says "around twenty kilometers".
# - Fall time from the top: about 12 minutes, landing at about 200 km/h, "the speed of a racecar" (NASA APOD 2011-04-04).
#   Check: Miranda g = 0.079 m/s^2; t = sqrt(2*20000/0.079) = 712 s = 11.9 min; v = 0.079*712 = 56 m/s = 202 km/h.
# - Second 1: 0.5*0.079*1^2 = 0.04 m = 4 cm.  Gravity ~124x weaker than Earth (9.81/0.079) -> "over a hundred times weaker".
# - Minute 1: v = 4.7 m/s = 17 km/h (bicycle). Minute 5: d = 0.5*0.079*300^2 = 3.6 km. Minute 10: v = 47 m/s = 171 km/h.
# - No atmosphere on Miranda -> no wind, no sound, a parachute cannot work. Surface ~ -190 to -210 C (not in narration).
# - Uranus from Miranda (orbit ~129,900 km, Uranus radius 25,559 km): angular size ~22 deg vs Moon 0.52 deg -> ~43x wider
#   -> "about forty times wider than our Moon". Miranda is tidally locked; Verona Rupes lies on the Uranus-facing side (lon ~348 E).
# - Everest 8.85 km -> 20 km is more than twice as tall.
# Sources: NASA APOD 2011 Apr 4 + 2016 Nov 27 (Verona Rupes); Wikipedia "Verona Rupes"; NASA Uranus/Miranda fact sheets.
#
# HOOK WORKSHOP (owner 21 Dec). Studied first seconds: "What If YOU were Born In SPACE?" (674K, 152-sub channel, 16 Dec):
#   title as a spoken question, then 2-4 word present-tense picture lines with an age ladder; xkcd "antimatter except Earth"
#   (587K): sentence 2 = calm contradiction ("doesn't end well... but surprisingly slow"); "This Planet Might Actually
#   Have Life" (1.16M, 25 s): bold claim in 5 words. Mechanisms only.
# 10 hooks scored (hook_check --short): 1 H2 7/7 | 2 H2 6 | 3 H2 6 | 4 H4 6 | 5 H4 6 | 6 H5 4 | 7 H5 6 | 8 H6 6 | 9 H6 5 | 10 H4 7/7
# Top 3: #1 H2 "You jump off a cliff. Twelve minutes later, you're still falling. And nothing is wrong." (CHOSEN)
#        #10 H4 "You step off a cliff twenty kilometers tall. You don't drop. You drift."
#        #7 H5 "You think the fall is the scary part. It's not. It's the landing."
# Why #1: a number that sounds wrong (12 min for ONE cliff), "Nothing is wrong" is a calm-wrong open loop, 3 short picture lines.
SCENES = [
 ('hook', 'JUMP', "You jump off a cliff. Twelve minutes later, you're still falling. And nothing is wrong."),
 ('where', 'MIRANDA', "This is Miranda, a tiny moon of Uranus. The cliff is around twenty kilometers tall. More than twice Mount Everest."),
 ('one', '1 SEC', "Second one, you drop four centimeters. Gravity here is over a hundred times weaker."),
 ('two', '1 MIN', "Minute one. You fall at the speed of a bicycle. No wind, no sound. There's no air."),
 ('three', '5 MIN', "Minute five, three and a half kilometers down. Uranus fills your sky, about forty times wider than our Moon."),
 ('twist', '10 MIN', "Minute ten, a hundred and seventy kilometers per hour. You pull your parachute. Nothing happens. No air to catch."),
 ('land', '12 MIN', "Minute twelve. The ground, at about two hundred kilometers per hour. Into solid rock."),
 ('end', 'PICK', "Jump with a jetpack, or never jump at all? A or B? You jump off a cliff."),
]
