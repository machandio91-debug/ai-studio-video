# Short #29: How Hot Can Air Get Before It Kills You? Original script.
# Facts (checked 28 Dec 2026, WebSearch):
# - Humid heat: theory put the survival limit at a wet-bulb temperature of 35 C (air at 35 C and ~100% humidity: sweat can't
#   evaporate, so it can't cool you; deadly within hours). Penn State 2022 (Vecellio, Wolf, Cottle, Kenney, J. Appl. Physiol.):
#   young healthy adults already lose control at ~30-31 C wet-bulb in humid air -> "can kill you" (hedged).
# - Dry heat: Death Valley's reliable highest readings ~54.4 C (Aug 2020, Jul 2021); in very dry air sweat evaporates fast and
#   cools you, people survive it with water and shade (still dangerous).
# - Charles Blagden, "Experiments and Observations in an Heated Room", Phil. Trans. 65 (1775): people sat for minutes in rooms
#   above boiling point (reported up to ~260 F / 127 C); eggs left in the room roasted hard (~20 min), a steak cooked
#   (Public Domain Review, Wikipedia, Linda Hall Library).
# - Venus surface ~465 C (NASA).
#
# HOOK WORKSHOP (28 Dec). Studied first seconds (mechanism only):
#   Reference: VanStein Films "What happens when you run 100 km/h?" PpwEbrlvhhw (2.5M, 4.1K subs, 704x): body redesign, a
#   step every 3-4 s, dry joke beats ("Sweating is good. Melting is not."), 3-2-1 reveal payoff.
#   Low Poly Shorts "Thick Water Is Bad" M650Nn2sCi8 (1.9M): "you might think nothing would happen... well" wrong-answer open,
#   then body part by body part. Zack D. Films "How Having Four Arms Would Work" (5.3M): plain body question, step build.
# 10 hooks (last two Shorts: H2 black hole, H1 loud -> not those), hook_check auto:
#   H5 "You think the hottest air kills you first. Wrong. Thirty-five degrees can kill you. A hundred and twenty? You walk out." 6
#   H5 "Everyone thinks a hundred degree air would kill you. A doctor sat in it for minutes. Thirty-five is worse." 6
#   H5 "You think heat is about the number. It isn't. Wet thirty-five can kill you. Dry one hundred can't." 6
#   H3 "You have a few hours. The air is only thirty-five degrees. But your sweat won't dry." 7
#   H3 "Ten minutes. That's how long a man sat in air hotter than boiling water. And he lived." 5
#   H4 "You vs air hotter than boiling water. Eggs cook beside you. You walk out fine." 5
#   H4 "You vs a room that cooks eggs. You'd think you lose. You don't." 6
#   H6 "Heat doesn't kill you. Wet heat does." 5
#   H6 "Your body can beat boiling air. It can't beat a humid summer." 5
#   H5 "You think a hundred and twenty degree air would kill you. You'd walk out fine. But a humid thirty-five? That can kill you." 7
#   Chosen: the last H5 (WRONG ANSWER). Manual 3/3: three pictures (120 C dial + smiling diver / diver walks out / humid 35 C
#   drops + sweating diver), premise by 0:06 (heat vs humidity), promise answered by the ladder, frame 0 = cover moment -> 10/10.
# Runner-ups: H3 "You have a few hours. The air is only thirty-five degrees. But your sweat won't dry." (7/7) |
#   H4 "You vs a room that cooks eggs. You'd think you lose. You don't." (6/7)
SCENES = [
 ('hook', '120°C', "You think a hundred and twenty degree air would kill you. You'd walk out fine. But a humid thirty-five? That can kill you."),
 ('humid', '35°C WET', "In wet air, your sweat can't dry. So it can't cool you."),
 ('dry', '54°C DRY', "Dry air at fifty-four, like Death Valley? Your sweat dries fast and cools you."),
 ('oven', '120°C', "In 1775, a doctor sat in a room hotter than boiling water. Eggs in there cooked. He walked out fine."),
 ('venus', '465°C', "Venus, four hundred sixty-five degrees? Nothing saves you."),
 ('end', 'YOU?', "Wet air at thirty-five, or dry air at one-twenty? Pick your room."),
 ('cta', 'SUBSCRIBE', "Subscribe, your body has more limits to test."),
]
