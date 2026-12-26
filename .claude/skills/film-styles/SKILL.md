---
name: film-styles
description: Pick and use one of 99 code-made film looks (watercolor, woodcut, blueprint, chalkboard, 3D map, papercut, X-ray, pixel art and more) from the open-source Lemo-Opuscar library for our own videos. Use when the owner names a style, says "Lemo", "Opuscar" or "naya style / alag look", or when a Facebook Reel or a new project needs a look different from our last ones. Not for the locked house styles of @explainerwithmr, @ScaleScopeShort and @NeonPulse2D unless the owner asks for that video.
---

# Film styles (Lemo-Opuscar library)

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

## Updating
The version is pinned in `scripts/setup.sh` (`PIN`). Move it only after reading the upstream changes and `LICENSE`.
