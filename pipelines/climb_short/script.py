# Short #25: How High Can You Climb Without Oxygen? Original script.
# Facts (checked 24 Dec 2026, WebSearch; Wikipedia/NASA hosts blocked here):
# - Altitude sickness usually starts above ~2,500 m (some people lower): headache first. MSD Manual "Altitude illness";
#   Better Health Channel (Victoria) "Altitude sickness".
# - Air pressure is about half of sea level near 5,500 m (standard atmosphere; 475 mbar at 5,950 m = 47%). "Each breath holds
#   half the air" = half the air (and oxygen) molecules per breath. Extreme altitude starts at 5,500 m.
# - "Death zone" above ~8,000 m: not enough oxygen to sustain life for long; the body uses up its reserves faster than it
#   can take in oxygen. National Geographic "How climbing Everest without oxygen can go very wrong".
# - Everest summit 8,849 m: air pressure about a third of sea level (~33 kPa vs 101 kPa).
# - 8 May 1978: Reinhold Messner and Peter Habeler, first ascent of Everest without supplementary oxygen (Guinness World
#   Records; PBS NOVA "First without oxygen"; EarthSky "This date in science"). Both came back down.
# - Hedge: limits vary a lot by person and acclimatization; heights are typical thresholds.
#
# HOOK WORKSHOP (24 Dec). Studied first seconds (mechanism only):
#   Reference: Kurzgesagt "Could You Have Two Hearts?" (1.4M, 25.9M subs): question premise, then step-by-step changes to YOUR
#   body, each step a consequence, payoff = "an extra life". ref_pace -> see research log.
#   Low Poly Shorts "Thick Water Is Bad" (1.8M): "you might think nothing would happen..." = wrong-belief flip, then body
#   consequences one by one. Zack D. Films "How Having Four Arms Would Work" (5M): starts in the middle of the action (end-first).
# 10 hooks (hook_check --short; last two Shorts were H3 / H4, so not those):
#   1 H2 "Your lungs pull in half the air. You're only five kilometers up." 6 | 2 H2 "Every breath you take holds one third..." 5
#   3 H1 "You can't think. Your lips turn blue..." 6 | 4 H1 "Your body is dying with every step. You're at 8,000 meters..." 6
#   5 H5 "Everyone thinks the top of Everest needs an oxygen tank..." 6 | 6 H5 "You think cold is the killer up there..." 6
#   7 H6 "You climb with no oxygen tank. How high can your body go?" 5 | 8 H6 "No oxygen tank. Just your lungs..." 4
#   9 H2 "At the top, the air has a third..." 4 | 10 H5 "You think climbing is the hard part. It isn't. Breathing is." 6
#   Rewrite of #4 -> "You're dying with every step. Eight kilometers up. But you keep climbing." 7/7. Manual: 3 beats on screen
#   (dying climber / 8 KM altimeter / still climbing) yes, premise by 0:05 ("Rewind. No oxygen tank") yes, promise answered (how
#   high, 1978 record) yes, frame 1 = cover (8 KM + you on the ridge) yes -> 10/10.
# Top 3: H1 rewrite (CHOSEN, end-first like Zack D.) | #5 H5 "Everyone thinks the top of Everest needs an oxygen tank..." |
#        #10 H5 "You think climbing is the hard part. It isn't. Breathing is."
SCENES = [
 ('hook', '8 KM', "You're dying with every step. Eight kilometers up. But you keep climbing."),
 ('start', '0 KM', "Rewind. No oxygen tank, just your lungs."),
 ('two', '2.5 KM', "Two and a half kilometers. Your head starts to pound."),
 ('five', '5.5 KM', "Five and a half. Each breath holds half the air."),
 ('eight', '8 KM', "Eight kilometers. The death zone. Your body uses more oxygen than it gets."),
 ('twist', '1978', "The top of Everest has a third of the air. In 1978, two men climbed it without oxygen. And came back down."),
 ('end', 'YOU?', "How high would you get? Comment your number."),
]
