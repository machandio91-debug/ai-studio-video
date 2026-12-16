# Short: What If Gravity Doubled for 5 Seconds? Teaser for Long #13 "What If Gravity Doubled Every Day for 20 Days?" (18 Dec).
# Original script. Facts / derivations:
# - 2 g: weight (force) doubles; a 70 kg person presses on the floor like 140 kg does today.
# - Blood is pulled down twice as hard -> pools in the legs; the heart must push it up against 2 g (hydrostatic column
#   heart->brain ~0.3 m: ~22 mmHg at 1 g, ~44 mmHg at 2 g). Greyout in relaxed people usually starts around 4-5 g,
#   so 2 g for 5 s is survivable (hedged: "fights", no fainting claim).
# - Fall time t = sqrt(2h/g): 1 m drop -> 0.45 s at 1 g, 0.32 s at 2 g ("about a third of a second").
# - Jump height h = v^2 / 2g: same take-off speed -> half; legs also push less net -> less than half.
# - Airliners (transport category) are designed for a limit load factor of +2.5 g (FAA 14 CFR 25.337) -> they hold,
#   but wings make 1 g of lift -> the plane starts to sink.
# - ISS: local g ~8.7 m/s^2 at ~400 km. Doubling adds ~8.7 m/s^2 inward for 5 s: 0.5*8.7*25 ~ 109 m ("around 100 m").
# - Gravity snaps back while leg muscles still push for 2 g -> net upward force ~1 g of body weight -> you hop up
#   (hedged: "you could actually pop off the ground").
# Sources: G-force (human tolerance), FAA 14 CFR 25.337, ISS altitude (NASA), basic kinematics.
SCENES = [
 ('hook', '0 S', "Gravity just doubled. You have five seconds."),
 ('one', '1 S', "One. You weigh double. Seventy kilos now feels like a hundred and forty. Your knees fold."),
 ('two', '2 S', "Two. Your blood sinks into your legs. Your heart fights to push it up to your brain."),
 ('three', '3 S', "Three. A dropped phone hits the floor in a third of a second. Your jump? Less than half as high."),
 ('four', '4 S', "Four. Airliners are built for two and a half g, so they hold, but they sink. The space station drops around a hundred meters."),
 ('twist', '5 S', "Five. Gravity snaps back. Your legs are still pushing for double, so you hop off the ground."),
 ('end', 'YOUR PICK', "Double gravity or zero gravity, for five seconds? A or B? Now imagine it doubling every day."),
]
