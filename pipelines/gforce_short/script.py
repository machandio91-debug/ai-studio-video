# Short #24: How Many G Can Your Body Survive? Original script.
# Facts (checked 23 Dec 2026, WebSearch; NASA/Wikipedia hosts blocked here):
# - 1 G = what you feel sitting still on Earth. G = acceleration felt as weight: at 3 G you feel three times heavier.
# - Rocket launch: astronauts feel about 3 G (Space Shuttle was capped at 3 G; Soyuz ~4 G). Hedged: "about".
# - Untrained people grey out / black out somewhere around 4-6 G (head-to-foot), because blood drains from the head and eyes:
#   grayout = loss of colour vision, then blackout. FAA "Acceleration in Aviation" brochure; PolyU flight physiology; Air & Space
#   Forces "G-Lock and the Fighter Jock".
# - Fighter pilots: a trained, fit pilot with a g-suit and the anti-G straining manoeuvre (squeezing legs/abdomen, special breathing)
#   can hold about 9 G, with difficulty.
# - 10 Dec 1954: Dr John Paul Stapp, rocket sled Sonic Wind No. 1, Holloman AFB: 632 mph, stopped in about 1.4 s, about 46.2 G
#   (most-quoted figure; some sources 40-46 G). Burst blood vessels in his eyes, temporary blindness; he recovered.
#   Smithsonian NASM "Record-breaking rocket sled created modern safety standards"; US Air Force "60 years later: the fastest man
#   on earth"; AFTC "On this day in test history".
# - Hedge: G limits depend on direction, time and training; the ladder is typical values, not exact limits.
#
# HOOK WORKSHOP (23 Dec). Studied first seconds (mechanism only):
#   Reference: Thomas Mulligan "Human Survival Limits" (2.9M, 2.2M subs): rule-of-threes ladder of body limits -> record holder
#   payoff ("the most anyone has survived was ..."), ~196 wpm talking, ref_pace -> hook style, TARGET_WPM 175.
#   cosmicpulse "Major Survives 9x Earth's Gravity" (4.3M, 6.7K subs): frame 1 = the face under 9 G, number in the title, no setup.
#   Makeshift Project "How long can a human survive" (1.4M): question ladder (water / food / air / sleep), viewer guesses each.
# 10 hooks (hook_check --short; last two Shorts were H2 / H3, so not those):
#   1 H5 "Speed can't hurt you. Stopping can..." 5 | 2 H5 "You think speed kills you..." 5 | 3 H4 "A rocket sled stops you..." 5
#   4 H4 "Forty-six times your own weight slams into you. And you survive." 6 | 5 H1 "Your eyes go dark. Your ribs crack..." 6
#   6 H1 "Nine G. Your vision is a tunnel..." 5 | 7 H6 "Your body has a breaking point..." 5 | 8 H6 "One G is you, right now..." 6
#   9 H5 "Everyone says six G kills you..." 6 (dropped: claim not solid) | 10 H4 "You weigh forty-six times more. For one second.
#   But you live." 7/7. Manual: 3 beats on screen (46x weight / 1 s timer / alive) yes, premise by 0:04 yes, promise answered
#   (46 G, Stapp 1954) yes, frame 1 = cover (46 G + you) yes -> 10/10.
# Top 3: #10 H4 (CHOSEN) | #5 H1 "Your eyes go dark. Your ribs crack. But you're still alive..." | #8 H6 "One G is you, right now..."
SCENES = [
 ('hook', '46 G', "You get forty-six times heavier. For one second. But you live."),
 ('one', '1 G', "One G. That's you right now, sitting still."),
 ('three', '3 G', "Three G. Like a rocket launch. Your chest feels three times heavier."),
 ('five', '5 G', "Five G. Blood drains from your eyes. The world turns gray."),
 ('nine', '9 G', "Now, nine G. Fighter pilots squeeze every muscle, just to stay awake."),
 ('twist', '46 G', "Forty-six G. In 1954, John Stapp stopped from 632 miles an hour in about a second. Stapp went blind for a while. He lived."),
 ('end', 'YOU?', "Where does your body give up? Five G? Or nine G? Comment yours."),
]
