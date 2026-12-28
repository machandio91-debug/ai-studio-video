# Short #21: Born on the Moon: Your First 18 Years. Original script (life-on-the-Moon thought experiment).
# Numbers + sources:
# - Moon surface gravity 1.62 m/s^2 = 0.165 g, about one sixth of Earth's (NASA Moon fact sheet).
# - Jump: same take-off speed, height scales with 1/g -> ~6x. A kid's 0.5 m standing jump on Earth -> ~3 m on the Moon.
# - Lunar day (sunrise to sunrise) = 29.5 Earth days: ~2 weeks of sunlight, ~2 weeks of night (NASA).
# - Surface temperature at the equator ~ +120 C by day, ~ -130 C at night (NASA LRO Diviner).
# - Radiation on the surface: 1,369 microSv/day measured by Chang'e 4 LND (Zhang et al. 2020, Science Advances,
#   doi 10.1126/sciadv.aaz1334) = ~2.6x the ISS, ~200x the average on Earth's surface (~2.4 mSv/yr = ~6.6 microSv/day).
# - Height: astronauts get up to 3% taller in space (spine unloading, NASA); a child raised in low g -> hedged "might".
# - Bones lose ~1-1.5% density per month in weightlessness (NASA risk page); after ~6 months on the ISS astronauts
#   need help to walk at first. Nobody has grown up in low gravity -> narration hedges ("probably", "scientists think").
# Sources: NASA Moon fact sheet; NASA LRO Diviner; Zhang et al. 2020 Science Advances; NASA "Astronauts' spines under
#   scrutiny"; NASA "Risk of spaceflight-induced bone changes".
#
# HOOK A (H1 END FIRST): "You were born on the Moon. At 18, you fly to Earth. And you can't stand up."
# HOOK B (H5 WRONG ANSWER): "Everyone thinks a Moon kid would be a superhero. On Earth, you'd be the weakest person in the room."
# HOOK C (H2 IMPOSSIBLE NUMBER): "Your first home gets two hundred times Earth's radiation. You were born there. On the Moon."
SCENES = [
 ('hook', 'AGE 0', "You were born on the Moon. At 18, you fly to Earth. And you can't stand up."),
 ('one', 'AGE 1', "Age one. Your first steps. Gravity is one sixth of Earth's. Every fall is slow."),
 ('two', 'AGE 5', "Age five. You jump three meters straight up. And one day lasts a whole month."),
 ('three', 'AGE 10', "Age ten. You never go outside without a suit. Radiation there is about two hundred times Earth's."),
 ('four', 'AGE 15', "Age fifteen. Astronauts grow up to three percent taller in space. You might be the tallest in your family."),
 ('twist', 'AGE 18', "Age eighteen. You land on Earth. You weigh six times more. Astronauts need help walking after six months. You had eighteen years."),
 ('end', 'PICK', "Stay on the Moon, or learn to walk on Earth? A or B? You were born on the Moon."),
]
