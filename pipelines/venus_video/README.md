# "Journey Down" format: What If You Fell Into Venus?

Our own reusable format for @explainerwithmr: the viewer falls through a world **layer by layer**.
Inspired only by the *genre* of big science-animation channels (flat vector, dark space, glowing focus object,
bold 2-3 word thumbnails). All characters, art, script, voice and music here are original.

## Format recipe (re-use for Jupiter, the ocean, Earth's core, the Sun, a black hole ...)
1. **Hook (40-50 s):** "Imagine you ..." + the surprising contrast (nice place, then hell) + "solid science vs mystery" promise.
2. **Layers (5-6 scenes, 40-60 s each):** each layer = one scene; the persistent **descent HUD** (altitude / temperature / pressure,
   `hud(h)` in `scenes.js`) keeps the viewer oriented. Compare every number to something familiar (oven, ocean depth, a movie).
3. **The big question:** two possible answers shown as "Version 1 / Version 2" split screen, with real studies + years.
4. **Ending:** why it matters for us + "which world should we fall into next?" (comment bait, subscribe).

## Files
| file | job |
|---|---|
| `script.py` | 9 scenes `(key, title, text)` |
| `tts.py` | Kokoro voice (am_michael 0.92) → `narration.wav` + `timeline.json` |
| `lib.js` | flat-vector canvas helpers (shared with the volcano video) |
| `scenes.js` | Venus visuals: `diver`, `venusBall`, `cloudBank`, `hud`, `dial`, `lander`, `shield` volcano, `split` |
| `main.js` / `page.html` / `render.js` | captions + frame loop, Playwright renderer (30 fps) |
| `audio.py` | original music + SFX from code |
| `thumb.js` | thumbnail |
| `build.sh` | render 4 segments in parallel → mix voice/music(ducked)/sfx → `final.mp4` |

Build: `python3 tts.py && ./build.sh && node thumb.js thumbnail.jpg` (needs `fonts/Montserrat.ttf` and Kokoro models in `models/`).
Upload: copy `final.mp4` → `ready/<name>/video.mp4`, add `info.json` → Actions → **Upload Ready Video** (private).
