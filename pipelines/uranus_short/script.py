# Short: What If You Fell Into Uranus? (planet-fall trend, Dec 2026). Original script. Facts / derivations:
# - Uranus escape velocity ~21.3 km/s (NASA fact sheet) -> a body falling in from far away hits the air at ~21 km/s.
#   Rifle bullet ~0.9-1 km/s -> "about twenty times faster than a rifle bullet".
# - Coldest planetary atmosphere in the Solar System: minimum ~49 K (-224 C) near the tropopause (NASA; Uranus is colder
#   than Neptune at the same level even though it is closer to the Sun, because it leaks very little internal heat).
# - Winds up to ~250 m/s (~900 km/h) (Voyager 2 / Keck / Hubble cloud tracking). Strongest Earth hurricanes ~300 km/h.
# - Hydrogen sulfide (H2S, rotten-egg gas) detected above the main cloud deck: Irwin et al. 2018, Nature Astronomy
#   (Gemini North telescope, NIFS spectrometer).
# - Atmosphere ~83% H2, ~15% He, ~2.3% methane; methane absorbs red light -> blue-green colour.
# - Deeper: pressure rises past thousands of bar; atmosphere blends into a hot, dense "icy" fluid mantle of water,
#   ammonia and methane (thousands of degrees). Deepest ocean on Earth ~1,100 bar.
# - "Diamond rain": proposed for Uranus/Neptune interiors; lab support Kraus et al. 2017 (Nature Astronomy, SLAC laser
#   shock experiments). Hedged: "scientists think it may rain diamonds".
# - Uranus has no solid surface to land on (hedged as "no ground to stop you" for the top layers).
# Sources: NASA Uranus fact sheet, NASA Uranus overview, Irwin et al. 2018, Kraus et al. 2017.
SCENES = [
 ('hook', 'ENTRY', "You just fell into Uranus. And it stinks."),
 ('one', '21 KM/S', "One. You hit the air at twenty one kilometers per second. Twenty times faster than a bullet."),
 ('two', '-224 °C', "Two. Minus two hundred twenty four degrees. The coldest air of any planet, even colder than Neptune."),
 ('three', '900 KM/H', "Three. Winds of nine hundred kilometers per hour throw you sideways. Triple a monster hurricane."),
 ('four', 'H2S', "Four. Then the smell. Clouds of hydrogen sulfide, the rotten egg gas. Telescopes found it in 2018."),
 ('twist', 'DIAMONDS', "Five. There is no ground. The air just gets thicker and hotter, until scientists think it may rain diamonds."),
 ('end', 'YOUR PICK', "Freeze at the top, or sink with the diamonds? A or B? You just fell into Uranus."),
]
