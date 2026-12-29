# Short #30: What If You Slipped Off the Space Station? Original script. Structure: ONE QUESTION (why does the fall take 216 days?).
# Facts (checked 29 Dec 2026, WebSearch):
# - ISS: ~400 km up, ~28,000 km/h, one orbit ~90 min, 16 sunrises and sunsets in 24 h (NASA Facts and Figures).
# - Gravity at that height is ~90% of the ground's; things float because they fall around Earth (NASA "What Is Microgravity?").
#   Check: (6371/6771)^2 = 0.885 -> "about ninety percent".
# - NASA EMU suit: ~8 h primary life support + 30 min backup (planned EVAs ~7 h). 8 h / 1.5 h = 5.3 laps -> "after about five laps".
# - SuitSat-1: old, empty Orlan suit pushed off the ISS by Tokarev and McArthur on 3 Feb 2006, burned up 7 Sep 2006 = 216 days
#   (NASA APOD, ARRL, Wikipedia). A real person would come down in a similar kind of time; it depends on height, drag and solar
#   activity -> "could fall for", explained in the description.
# - Real spacewalkers are tied on and NASA suits carry a small jetpack (SAFER) for this: description, hedged.
#
# HOOK WORKSHOP (29 Dec). Studied first seconds (mechanism only):
#   Reference: themachinelab "What If You Dropped 10 kg of Tungsten From Space?" Z42dJ70fHPo (1.6M, 3.8K subs, 223x): object already
#   falling, a clock + a speed every line, flip ("a crater, not a nuke"). Our story is the opposite: a body that does NOT come down.
#   After Mind "How to Survive Falling Out of a Plane" 2FGshBIdFjs (2.2M): you + a clock in sentence one, real 1944 event as payoff.
#   BOU "The CRAZIEST Space Events of 2027!" EGCyiOfIdm4 (1.5M in 2.5 days): 26 s, one idea, bold claim.
# 10 hooks, hook_check auto (last two Shorts: H2, H5 -> not those):
#   H6 "You slipped off the Space Station. You could fall for two hundred sixteen days. But you never hit the ground." <- chosen
#   H1 "You're falling right now. Twenty-eight thousand kilometers an hour. And you feel nothing." 7 (runner-up)
#   H6 "You will never hit the ground. You fell two hundred sixteen days ago. You're still up here." 7 (runner-up)
#   H4 "You watch the Space Station float away. Four hundred kilometers of nothing below. You don't drop." 7
#   H3 "You have eight hours of air. The fall lasts two hundred sixteen days. You just slipped." 6
#   H3 "You lost your grip in space. Nobody hears it. Two hundred sixteen days later, you're still falling." 6
#   H4 "You vs the whole Earth. It pulls you down for two hundred sixteen days. It keeps missing." 6
#   H6 "You can't fall off the Space Station. Try it. You circle Earth sixteen times a day." 6
#   H1 "You fell off the Space Station. Your fall takes two hundred sixteen days. You never land." 6
#   H1 "You burn up like a shooting star. Two hundred sixteen days ago, you slipped." 5
SCENES = [
 ('hook', '216 DAYS', "You slipped off the Space Station. You could fall for two hundred sixteen days. But you never hit the ground."),
 ('grav', '90%', "Is gravity gone up here? No. It's still about ninety percent."),
 ('speed', '28,000 KM/H', "But you're flying sideways, at twenty-eight thousand kilometers an hour. You fall, and the Earth curves away under you."),
 ('laps', '16 SUNRISES', "So you keep missing it. Sixteen sunrises a day."),
 ('air', 'LAP 5', "After about five laps, your oxygen runs out."),
 ('real', '2006', "In 2006, astronauts pushed out an empty spacesuit. It really circled for two hundred sixteen days."),
 ('burn', 'SHOOTING STAR', "Then it burned up, like a shooting star."),
 ('cta', 'SUBSCRIBE', "Subscribe, and hold on tight."),
]
