# Short: "Your Speed Doubles Every Second" (@explainerwithmr). Original script, idea from our own Shorts queue
# ("What if your speed doubled every second?"), packaged like the channel's two winners (Gravity 5 s, Tunnel 12,742 km):
# YOU + exact number + body-in-physics, second-by-second ladder.
# Facts (checked 21 Dec 2026). Model: start at walking pace 1.4 m/s, speed doubles every second -> v(n) = 1.4 * 2^n m/s.
# - n=4: 22.4 m/s = 81 km/h. fastest sprinter (Usain Bolt) top speed ~12.4 m/s (2009 Berlin split) -> almost 2x.
# - Acceleration while going from second n to n+1 = 1.4 * 2^n m/s^2:
#     6->7: 89.6 m/s^2 = 9.1 g. Trained fighter pilots with G-suits tolerate ~9 g for short periods; most untrained
#     people lose vision / black out around 4-6 g (G-LOC). Narration hedges: "most people black out before this".
# - n=8: 358 m/s > speed of sound at sea level, 343 m/s (20 C) -> sonic boom.
# - n=13: 11,469 m/s > Earth's escape velocity 11.2 km/s. Objects that fast in air glow (meteors enter at 11-72 km/s).
# - n=15: 45,875 m/s = 46 km/s > escape velocity from the Sun at Earth's distance, ~42.1 km/s -> "even the Sun can't hold you".
# - n=27: 1.88e8 m/s (63% of light). n=28: 3.76e8 m/s > c = 299,792,458 m/s -> forbidden by special relativity:
#   speed can only get closer to c, the energy needed grows without limit. So "second twenty-eight" is where doubling stops.
# Sources: NASA (escape velocity), NIST / standard atmosphere (speed of sound), IAAF/World Athletics 2009 Berlin splits (Bolt),
#   FAA / USAF aerospace physiology (G-LOC, ~9 g with G-suit), special relativity (any physics text).
#
# HOOK (channel-plan HOOK_SYSTEM, H1 END FIRST): open on the most extreme moment (chasing light, losing),
# then "Twenty-eight seconds ago, you were walking" (premise by ~6 s), then the second-by-second ladder. Loop: last line
# returns to the hook picture. Delivery style: hook (fast) like the winners.
SCENES = [
 ('hook', '27 S', "You're running at nearly two thirds light speed. But light still wins."),
 ('premise', '0 S', "Twenty-seven seconds ago, you were walking. Then your speed started to double, every single second."),
 ('four', '4 S', "At second four, you hit eighty kilometers an hour. You pass the fastest sprinter on Earth like he's standing still."),
 ('seven', '7 S', "At second seven, nine times your weight crushes you into your shoes. Most people black out before this."),
 ('eight', '8 S', "At second eight, you reach three hundred fifty meters per second. Boom. You just broke the sound barrier."),
 ('thirteen', '13 S', "At second thirteen, you hit eleven kilometers per second. Fast enough to leave Earth. The air around you burns red hot, like a meteor."),
 ('fifteen', '15 S', "At second fifteen, you hit forty-six kilometers per second. Now even the Sun can't hold you."),
 ('twist', '28 S', "At second twenty-eight, one more double means beating light. Physics says no. You only get closer."),
 ('end', 'LOOP', "Your body gave up at second seven. Physics stops you at twenty-eight. So you're still chasing that light."),
]
