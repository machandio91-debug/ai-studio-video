# Short #23: You Have 15 Seconds in Space Without a Suit. Original script.
# Facts (checked 22 Dec 2026):
# - Exposure to vacuum: about 10-15 s of useful consciousness, then blackout as oxygen-poor blood reaches the brain
#   (NASA "Ask an astrophysicist" + Bioastronautics Data Book: 9-12 s of useful consciousness). "Second fifteen ... dark" is the
#   upper end; the 1966 NASA chamber case (below) blacked out at about 14-15 s.
# - Breathe out: holding your breath in a sudden vacuum over-expands and tears the lungs (pulmonary barotrauma). NASA / NASA
#   Johnson Space Center safety notes; standard decompression advice.
# - Ebullism: below ~6.3 kPa (Armstrong limit) body-temperature water boils. Saliva/tear film bubbles first. The body swells
#   (skin + tissue swelling), but the skin is strong enough to hold it: you do NOT explode.
# - 1966: Jim LeBlanc, NASA Manned Spacecraft Center (Houston) vacuum-chamber test, suit hose came loose; he remembered the
#   saliva on his tongue starting to bubble, lost consciousness after ~14 s, the chamber was re-pressurised and he recovered.
# - Hedge: there's no exact second-by-second schedule for a human; the ladder gives the order of events, not exact times.
# Sources: Live Science "human body no spacesuit"; Smithsonian NASM Ask an Explainer; Guinness WR 1966 exposure; UH Engines ep. 2691;
#   Jim LeBlanc interview (NASA/Discovery 2008 footage).
#
# HOOK WORKSHOP (22 Dec). Studied first seconds (mechanism only): "What If You Dropped 10 kg of Tungsten From Space?" (1.4M,
#   3.5K subs): "No rocket, no push. You just let go." 3 tiny lines then a time ladder (After 40 s / 3 min / last 19 s);
#   "What would it take to run on water?" (1.8M): "Let's see how far you get with the body you have now" = YOU + body;
#   benchmark BOU "Earth Isn't the Strongest Magnet" (141K in 3 days, 19 s): bold claim + one idea.
# 10 hooks scored (hook_check --short, fixed teen numbers): 1 H3 7/7 | 2 H3 5 | 3 H1 5 | 4 H5 5 | 5 H5 5 | 6 H4 6 | 7 H1 5 |
#   8 H6 5 | 9 H3 4 | 10 H2 6/7.  Manual: 3 beats on screen (timer / no suit / no boom) yes, premise by 0:04 yes,
#   promise (15 s, no explosion) answered yes, frame 1 = cover (15 s timer + you) yes -> 10/10.
# Top 3: #1 H3 "You have fifteen seconds. No suit, no air. And you don't explode." (CHOSEN; last Short was H4/H2, so H3 rotates)
#        #10 H2 "Your spit boils at body heat. You're in space, without a suit. Fifteen seconds."
#        #6 H4 "Empty space is all around you. No suit. And you feel almost nothing."
SCENES = [
 ('hook', '15 S', "You have fifteen seconds. No suit, no air. And you don't explode."),
 ('one', '1 S', "Second one. Breathe out, fast. Holding your breath tears your lungs."),
 ('two', '3 S', "Second three. Your spit starts to boil, right on your tongue."),
 ('three', '8 S', "Second eight. Your body swells, but your skin holds it in."),
 ('four', '15 S', "Second fifteen. Your blood runs out of oxygen. Everything goes dark."),
 ('twist', '1966', "But you're not dead. A NASA test subject felt this in 1966. Air came back, and he woke up."),
 ('end', 'PICK', "Door or helmet first? A or B? You have fifteen seconds."),
]
