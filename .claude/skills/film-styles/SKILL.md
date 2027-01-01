---
name: film-styles
description: Pick and use one of 99 flat film looks (Lemo-Opuscar) or 630 real-3D looks made in C++ (claymation, origami, needle felt, woodblock, voxel, neon, pixel art) for our own videos. Use when the owner names a style, says "Lemo", "Opuscar", "630 styles", "clay", "3D" or "naya style / alag look", when a scene needs real 3D depth or a handmade look, or when a Facebook Reel or a new project needs a look different from our last ones. Not for the locked house styles of @explainerwithmr, @ScaleScopeShort and @NeonPulse2D unless the owner asks for that video; the C++ 3D looks are allowed there too, as one scene that needs it (owner, 1 Jan 2027).
---

# Film styles (Lemo-Opuscar: 99 flat looks; C++ 3D Styles: 630 real-3D looks, section below)

A library of looks, not a video generator: each style has a `STYLE.md` (colour, type, motion, camera, sound) and the film is
drawn in code by Claude. Free, no GPU, no credits. Source: https://github.com/lemomo-ai/lemo-opuscar

## Setup (once per container, a few seconds)
```bash
sh .claude/skills/film-styles/scripts/setup.sh        # library goes to ~/lemo-opuscar, outside this repo
sh .claude/skills/film-styles/scripts/setup.sh list   # the 99 styles and what each is good for
```
Gallery to show the owner: https://lemomo-ai.github.io/lemo-opuscar/

## How we use it
1. **Pick** the style that explains this topic best (wildlife journey: `printed-long-take`; how a plant works: `colored-pencil`;
   irrigation: `hardcore-info` or `blueprint`; place or route: `map-explainer`). Not one used in the last 7 days for that Page (`reels/LOG.md`).
2. **Read** `~/lemo-opuscar/styles/<slug>/STYLE.md`. If you need a technique (a brush, a paper texture), also
   `setup.sh demo <slug>` and read its code, after our script is written.
3. **Build in Remotion** as usual (`remotion/`, ReelBase for Reels, 1080x1920, 30 fps): apply the style's colours, materials, type and motion.
   For heavy canvas / WebGL looks you may use the library's own renderer instead: a page with `window.DUR`, `window.READY = true` and
   `window.render(t)`, then run the `export` line that setup prints and
   `cd ~/lemo-opuscar && node core/render/video.mjs <page folder> --fps 30 --size 1080x1920 --out <file.mp4>`; put our narration and music on it with ffmpeg.
4. **Everything else stays ours:** the channel's playbook, length and hook, our narrator voice (owner's clone where set), captions, our music,
   facts + sources, stills check, preflight, AI label, private / scheduled upload. Their guides ask the user questions and
   describe other voices; in this repo our `CLAUDE.md` and the owner's "no routine questions" rule win.
5. **Log** the style in the row: `look: lemo <slug>`.

## License rules (channels are monetized, this repo is public)
- Films we make are ours, commercial use included, no credit needed. Code is MIT.
- Their `.md` guides are CC BY-NC with a special permission to use them for making our own films. **Never commit a `STYLE.md` or any other
  guide of theirs (or an edited copy) to this public repo.** They stay in `~/lemo-opuscar`.
- Never reuse a demo film, its story, footage, pictures, narration or characters. Never use Clawd (the orange mascot in `living-screencast`) or
  product logos. Fonts, textures and samples in a demo keep their own licence: check its `CREDITS` first.
- Do not use their `edge-tts` voices; and never remake a scene from an existing film.
- `manga-panels`, `text-flash-cuts` and `comic-history` need an image generator: skip them.

## 630 real-3D looks in C++ (owner, 1 Jan 2027: "zaroorat parne per laazmi use karen")
Source: https://github.com/petergpt/cpp-3d-styles (MIT, commercial use fine). Free, no GPU, no credits. **Every chat uses it when a scene needs it:**
a handmade / 3D look explains the thing better than flat shapes, the last videos looked alike (`variety.py`), or the owner names a style.
Not in every video: our own flat Remotion scenes stay the normal way, and a locked house style keeps its colours, narrator, captions and schedule.

```bash
sh .claude/skills/film-styles/scripts/setup_cpp.sh                       # once per container
sh .claude/skills/film-styles/scripts/setup_cpp.sh find "soft paper animals"   # up to 3 styles
sh .claude/skills/film-styles/scripts/setup_cpp.sh show 370              # recipe: form, surface, light
E=$(sh .claude/skills/film-styles/scripts/setup_cpp.sh engine 370)       # its renderer code
python3 .claude/skills/film-styles/scripts/cpp_shot.py .claude/skills/film-styles/cpp/clay_planet.cpp still.png --engine "$E" --still 150 --size 540x960
python3 .claude/skills/film-styles/scripts/cpp_shot.py .claude/skills/film-styles/cpp/clay_planet.cpp out.mp4 --engine "$E" --frames 180
```
1. **Our subject, our scene.** Start from `cpp/clay_planet.cpp` (our clay Jupiter with 11 Earths, style 370): new planet, animal or object, same structure.
   Never their characters or stories (the fox, the strongman, the badger...). Another style = another engine with other function names: read its `README.md` first.
2. **Check stills first** at 540x960 (about 2 s each), 4 or 5 moments, then the full size. Measured here with 4 cores: 6 s of 1080x1920 in 42 s, each pose held
   for two frames. Felt, fur and fog cost more: time 10 frames before you start, and render long scenes as parts.
3. **One strong scene of 3 to 8 s per video** (the hook or the key picture), not the whole video. Put the mp4 in the Remotion comp (`OffthreadVideo`) with our voice, captions and music.
4. Sizes and distances still have to be true (take the nearness of the lens into account, as `clay_planet.cpp` does) or say "not to scale".
5. Log `look: cpp3d <number>` in the video's row; not the same number again within 7 days on one channel. Commit only our own `.cpp`, never their library.

## Updating
The versions are pinned in `scripts/setup.sh` and `scripts/setup_cpp.sh` (`PIN`). Move it only after reading the upstream changes and `LICENSE`.
