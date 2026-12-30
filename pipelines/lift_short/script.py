# Short #31: Can One Jump Save You in a Falling Elevator? Original script. Structure: MYTH FIX (the last-second jump).
# Facts (checked 30 Dec 2026, WebSearch):
# - Free fall from 10 floors, ~3 m each = 30 m: t = sqrt(2*30/9.81) = 2.47 s, v = 24.3 m/s = 87 km/h (own calculation, no air drag or
#   rail friction). MythBusters ep. 17 dropped a car from 9 floors: about 53 mph / 85 km/h, jump idea "busted".
# - A jump that lifts you ~30 cm leaves the floor at sqrt(2*9.81*0.3) = 2.4 m/s = 8.7 km/h -> "about nine" (MythBusters: only 2-3 mph,
#   so ours is the generous version). 87 - 9 = 78.
# - In a freely falling car you have no weight against the floor; a push sends you up until the ceiling stops you (free-fall physics).
# - Lying flat on the floor is the usual expert advice (MythBusters, NBC News) but nobody can promise it works -> "best bet".
# - (on screen in 'flat' + description) Real elevators: several cables + a safety brake that grips the rails (Otis principle).
# - 28 July 1945: a B-25 bomber hit the Empire State Building; elevator operator Betty Lou Oliver (20) fell 75 storeys and survived with
#   serious injuries. Guinness: longest fall survived in a lift; severed cables piled up below like a spring, trapped air slowed the car.
#
# HOOK WORKSHOP (30 Dec). Studied first seconds (mechanism only):
#   Reference: The Why's Factory "NEVER JUMP IN A FALLING ELEVATOR" LZ_xnxkzxBw (1.8M, 50x): a danger everybody has thought about, warning
#   in sentence one. Its body is a dialogue of two boys; ours is YOU + numbers + a real survivor, so no shared scenes or lines.
#   After Mind "How to Survive Falling Out of a Plane" 2FGshBIdFjs (2.2M): you + a clock first, a real 1944 survivor as payoff.
#   Zack D. Films "Push A Long Pencil" mCQOfy300tw (6.7M): an everyday object, the obvious guess, then why it is wrong.
# 10 hooks (last two Shorts: H6, H5 -> not those):
#   H3 "Your elevator is falling. Impact in two and a half seconds. And you weigh nothing." (7/7 auto) <- chosen
#   H3 "You have two and a half seconds. Your elevator just dropped ten floors. Your feet leave the ground." (runner-up)
#   H1 "Your head just hit the ceiling. You fell ten floors. You jumped at the worst second." (runner-up)
#   H2 "You weigh zero kilos right now. Your elevator is falling ten floors. Your shoes float."
#   H4 "You vs a falling elevator. Eighty-seven kilometers an hour. You get one jump."
#   H1 "You jumped. The elevator hit at eighty-seven. You still felt seventy-eight."
#   H3 "Ten floors left. You bend your knees. Nothing holds you down."
#   H2 "Two and a half seconds. That's your whole fall. You get one jump."
#   H4 "Your legs against ten floors of falling steel. You jump. You lose."
#   H1 "You're stuck to the ceiling of a falling elevator. Two seconds ago, you jumped."
SCENES = [
 ('hook', '2.5 SECONDS', "Your elevator is falling. Impact in two and a half seconds. And you weigh nothing."),
 ('ceil', 'JUMP?', "So you jump? You fly straight into the ceiling."),
 ('speed', '87 KM/H', "Time it perfectly, then. After ten floors, you're falling at eighty-seven kilometers an hour. Your best jump cancels nine."),
 ('hit', '78 KM/H', "You still hit at seventy-eight."),
 ('flat', 'LIE FLAT', "Your best bet? Lie flat, and spread the impact."),
 ('real', '75 FLOORS', "But in 1945, a bomber hit the Empire State Building. Betty Lou Oliver fell seventy-five floors."),
 ('lived', 'SHE LIVED', "She lived. The broken cables piled up under her, like a spring."),
 ('cta', 'SUBSCRIBE', "Subscribe, and take the stairs."),
]
