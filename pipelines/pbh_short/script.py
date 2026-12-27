# Short #28: Can an Atom-Sized Black Hole Kill You? Original script.
# Facts (checked 27 Dec 2026, WebSearch; arxiv.org / earthsky.org blocked here, so news write-ups of the paper):
# - Robert J. Scherrer (Vanderbilt), "Gravitational effects of a small primordial black hole passing through the human body",
#   arXiv:2502.09734, Int. J. Mod. Phys. D (2025). Two effects: a supersonic shock wave in tissue (main one) and tidal forces.
# - Shock wave: damage like a .22-caliber rifle bullet for a black hole of about 1.4e17 g = 1.4e14 kg ("about the mass of an asteroid");
#   lighter ones would pass through unnoticed (Vanderbilt news Oct 2025, phys.org Nov 2025, IFLScience, ZME Science).
# - Tidal tearing of brain cells needs about 7e18 to 7e19 g (= 50 to 500x heavier) (IFLScience, phys.org).
# - Size: Schwarzschild radius r = 2GM/c^2 = 2*6.674e-11*1.4e14/(3e8)^2 = 2.1e-13 m; an atom is ~1e-10 m -> ~500x smaller than an atom.
# - Odds: "The number density of primordial black holes with a mass above this cutoff is far too small to produce any observable
#   effects on the human population" (Scherrer). Primordial black holes are still hypothetical: hedged "should never happen".
#
# HOOK WORKSHOP (27 Dec). Studied first seconds (mechanism only):
#   Reference: Knox Clips "What If a Tiny Black Hole Hit You?" _iFgjtpO2Og (2.8M in 1 day, 40K subs): "it already happened, no damage
#   yet" open, then cause -> effect. After Mind "How to Survive Falling Out of a Plane" 2FGshBIdFjs (2.2M, 39.5K subs): "you have
#   three minutes" clock open. Kurzgesagt "Could You Have Two Hearts?" (1.4M): plain body question title.
# 10 hooks (last two Shorts: H5 orbit, H1 loud -> not those), hook_check auto:
#   H2 "A trillion-ton black hole just went through you. It's smaller than an atom. But you feel nothing. Yet." 7 (too close to ref)
#   H2 "You just got hit by a hundred trillion kilos. But nothing touched your skin." 7
#   H2 "You weigh 70 kilos. The thing inside you weighs an asteroid. But it's smaller than an atom." 7
#   H3 "You have one second. A black hole is in your chest. But you don't feel it." 7 (wrong: it's inside you ~a microsecond)
#   H3 "One millionth of a second. That's how long a black hole spends inside you. But it's enough." 6
#   H4 "A black hole flies through you. It's 1,000 times smaller than an atom. You don't even bleed." 7
#   H4 "You vs a black hole smaller than an atom. You'd think you win. You don't." 7
#   H6 "A black hole smaller than an atom can kill you. Not by eating you. By pulling." 5
#   H6 "Black holes don't need to be big to hurt you. One atom wide is enough." 5
#   H4 "A black hole the weight of an asteroid hits you. But you don't feel it. Not at first." 6
#   Chosen: H2 IMPOSSIBLE NUMBER "You just got hit by a hundred trillion kilos. But nothing touched your skin." manual 3/3: beats on screen
#   (100 TRILLION KG weight tag slams down / skin untouched / atom-sized dot), premise by 0:05 ("It was a black hole, smaller than an
#   atom."), promise (what it does to you) answered by the weight ladder, frame 0 = cover moment -> 10/10.
# Runner-ups: H4 "You vs a black hole smaller than an atom. You'd think you win. You don't." | H2 "You weigh 70 kilos. The thing inside
#   you weighs an asteroid. But it's smaller than an atom."
SCENES = [
 ('hook', '100 TRILLION KG', "You just got hit by a hundred trillion kilos. But nothing touched your skin. It was a black hole, smaller than an atom."),
 ('light', 'LIGHTER', "A lighter one? It passes right through you. You'd never know."),
 ('shot', '= A BULLET', "This one weighs as much as an asteroid. Its gravity yanks your cells. It hits like a rifle bullet."),
 ('brain', '50x HEAVIER', "Fifty times heavier? It can pull the cells in your brain apart."),
 ('rare', 'RARE', "Relax. They're so rare, a physicist found it should never happen to anyone."),
 ('end', 'YOU?', "Bullet or brain? Which one scares you more?"),
]
