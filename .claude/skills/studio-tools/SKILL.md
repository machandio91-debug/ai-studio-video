---
name: studio-tools
description: Extra free tools for our own videos, set up and tested for this repo - Manim (graphs, math and diagram animation), Blender in Python (real 3D renders), Librosa (cuts on the music beat), PixelFX (244 pixel-art effects), Rapier physics in Remotion (falling, stacking, crashing objects), Video Shotcraft (camera-move and transition recipes), Earshot (sound effects from words, made in code), Soundbox / Mirli (local AI sound effects and music), Cinetic (motion design guide: words that turn into the picture, cuts, rhythm), Upscale (makes a small photo bigger and sharper), Diagram Design (54 kinds of diagram: layers pulled apart, timelines, size and rank charts), Paper Lookup (find the real study behind a fact). Use when a scene needs real 3D, real physics, a graph or equation, beat-synced cuts, a pixel-art effect, a sound effect or a cinematic camera move, or when the owner names one of these tools or "Blender MCP".
---

# Studio tools

Optional helpers for ONE scene or effect. The channel's playbook, house style, voice, length, schedule, facts check, preflight and
AI label stay as they are. Remotion stays the place where the final video is put together. All free, no credits, no GPU needed.

## Setup (once per container; install only what this video needs)
```bash
sh .claude/skills/studio-tools/scripts/setup.sh librosa     # or: manim | blender | pixelfx | shotcraft | earshot | cinetic | upscale | diagrams | papers | skillscan | all
```
`soundbox` is separate (about 11 GB with two models), never part of `all`. Everything goes to `~/studio-tools`, outside this repo. Physics needs only `npm ci` in `remotion/`.

## Which tool for what
| Need | Tool | How |
|---|---|---|
| Graph, equation, diagram that builds itself | **Manim** | `~/studio-tools/venv-manim/bin/manim -r 1080,1920 --fps 30 --media_dir <out> file.py Scene`. Start from `examples/manim_demo.py`. No LaTeX here: use `Text`, not `Tex` / `MathTex` |
| A real 3D object (planet, machine, cutaway) | **Blender** (`bpy`, no window) | `~/studio-tools/venv-bpy/bin/python examples/blender_demo.py <out> <frames> <w> <h> <samples>`. CPU only: the demo planet at 540x960, 24 samples took about 4 s a frame, so time one full-size frame first and keep it to short loops or stills |
| Cuts and pops on the music beat | **Librosa** | `~/studio-tools/venv-audio/bin/python scripts/beats.py music.mp3 beats.json` gives `beat_frames` at 30 fps. The bpm is an estimate; if `steady` is false do not cut to it. Speech timing always wins over the beat |
| Pixel-art fire, explosion, rain, coins, confetti | **PixelFX** | `cd ~/studio-tools/pixelfx && node tools/list.mjs`, then `node tools/render.mjs ui/confetti --sheet --out <folder>`: a transparent PNG sheet + JSON to play in Remotion (`imageRendering: 'pixelated'`). Look at `contact.png` first |
| Things that fall, stack, crash, roll | **Rapier physics** | `remotion/src/components/bakedPhysics.tsx`, example `remotion/src/videos/PhysicsDemo.tsx`. Render with `--gl=swangle` in the cloud |
| Camera move, transition, text reveal ideas | **Video Shotcraft** | Read one card in `~/studio-tools/video-shotcraft/references/shots/<group>/`, then the demo code it names. Cards are in Chinese and made for product promos: take the motion, not the look |
| Sound effect: whoosh, pop, hit, water, wind, footsteps, animals | **Earshot** (first choice) | `~/studio-tools/venv-earshot/bin/earshot make "a deep whoosh" -o remotion/public/<folder>/sfx/whoosh.wav` (seconds, no model). See "Sound effects" below |
| A sound Earshot does not have, or AI music | **Soundbox** (now called Mirli) | `cd ~/studio-tools/soundbox && npx mirli pull <model>`, then `npx mirli run <model> "<prompt>" --duration 4 --out x.wav`. Slow here (no GPU): one 10 s sound took about 2.5 minutes, 15 s of music about the same; run it in the background, nothing else heavy beside it |
| A line or word that changes into the next picture, a stronger opening or cut | **Cinetic** | Read `~/studio-tools/cinetic/skills/cinetic-studio/references/motion-design.md` (then `effects.md`, `type-and-vfx.md`), take ONE idea and build it in Remotion. See "Cinetic" below |
| A photo too small for 1080x1920 (post, story, still) | **Upscale** (Real-ESRGAN) | `cd ~/studio-tools/upscale && ./realesrgan-ncnn-vulkan -i in.png -o out.png -n realesrgan-x4plus -s 4`. CPU only: a 200x200 crop took 45 s, so one still at a time, never video. Faster for drawings: `-n realesr-animevideov3` (270x338 in 9 s) |
| A photo post or scene that explains with a diagram | **Diagram Design** | Pick a type in `~/studio-tools/diagram-design/skills/diagram-design/references/type-*.md` (`exploded`, `layers`, `timeline`, `unit-grid`, `nested`, `bar` with its dumbbell form), look at `assets/example-*.html`, then draw it in Remotion in our colours and fonts |
| The real study behind a health, animal or space fact | **Paper Lookup** | Read `~/studio-tools/science-skills/skills/paper-lookup/SKILL.md` and the one `references/<database>.md` you use. See "Paper Lookup" below |
| Is a new skill from GitHub safe? | **SkillSpector** (NVIDIA, Apache-2.0) | `~/studio-tools/venv-skillscan/bin/skillspector scan <folder> --no-llm`. See "New skills" below |

(`examples/` and `scripts/` are in this skill's folder.)

## Rules learned while testing
- **Physics:** never put react-three-rapier's live `<Physics>` in a video that is rendered. Remotion draws frames out of order in several
  tabs, and in our test it showed the wrong moment. `useBakedPhysics` runs the same Rapier engine once and gave identical frames with 1 and 3 tabs.
  The live version is fine only for playing around in a browser.
- **Real physics is not a fact check.** A simulation looks convincing with any numbers: real sizes, speeds and results still need a source.
- **Shotcraft asks questions and dispatches helpers** in its own guide; in this repo our CLAUDE.md and "no routine questions" win.
  Do not use its publishing script; uploads go only through our own workflows.
- **Realistic Blender scenes** can look like real footage: follow the AI / altered content disclosure rules in CLAUDE.md.

## Sound effects (Earshot, Soundbox)
- **Read Earshot's answer.** `not understood: cave` or `only the nearest sound it has` means the file is something else: change the words
  or pick with `--sound <id>` (`earshot sounds --search "drip"`). Loops: `--dur 12`.
- In Remotion put the sound on the exact frame of the event, inside the scene: `<Sequence from={f}><Audio src={staticFile(...)} volume={0.25} /></Sequence>`.
  The loudest moment is not at 0: start it `peak at` seconds earlier so the hit lands on the picture.
- Few and quiet: one sound per real event, never over a spoken word, then the channel's own mix check. @explainerwithmr keeps its DAILY_SOP sound rules.
- We cannot hear: tell the owner which sounds are new in the video. A made animal voice or real-world sound is an effect, not a recording:
  never present it as the real sound of that species (NeonPulse / Nature facts).
- **Soundbox models:** only the ones marked "Commercial OK": `audiocpp-midashenglm-gen` (sounds, Apache-2.0) and `audiocpp-ace-step` (music, MIT).
  Stable Audio 3 and MiniMax carry conditions: only after the owner has read and accepted them. "Non-commercial" or "Unconfirmed" = never.
- **Voices stay as they are.** Never use Soundbox / Mirli to clone or make a narrator: narration goes only through `narrator.py`, and the owner's recording never goes into another tool.
- Music stays `make_music.py` by default (our own code, no claims). AI music is an extra, only when the owner asks.
- Its server has no password: keep it on 127.0.0.1 and stop it after use.

## Cinetic and Upscale (30 Dec 2026)
- **Cinetic is a guide for product launch films.** Take the motion idea, not the look, the default 60 fps / 1920x1080 / sans-only rules, its sample
  films or music. Our formats, fonts, captions, voice and `make_music.py` stay. Its own scripts run with `~/studio-tools/venv-cinetic/bin/python`.
- One Cinetic idea per video and a different one next time: the same trick in every video is a template (`variety.py`).
- **Upscale invents detail.** Fine for a mood picture. Never for a photo shown as evidence (NASA, microscope, study picture): show that one at its real
  size. Look at the result at full size for odd textures. The picture's own licence stays the same.

## Diagram Design and Paper Lookup (30 Dec 2026)
- **Diagrams:** take the layout, not the grey-and-orange skin or the small labels. Our posts are read on a phone: at most 4 to 6 parts, big words,
  every number checked. Skip its question about a style guide: our Page and channel looks are the guide. A different type each time (`variety.py`).
- **Paper Lookup:** use it when a script leans on a study: title, year, how many people or animals, what was measured. Read the abstract before you quote a
  number, and give the DOI or PMC link in the description. No result = not proven: hedge or leave the claim out. Start with Europe PMC and PubMed (`europepmc.md`, `pubmed.md`): both
  worked here on 30 Dec without a key; OpenAlex too. Semantic Scholar answered "too many requests". A refused host in another environment: use web search. Send only the topic: never the owner's name or e-mail (some of these sites ask for one, leave it out).
- `skills/scientific-critical-thinking` beside it: a checklist for "is this study strong enough", useful for NeonPulse2D.

## Blender MCP (only on the owner's laptop)
MCP for Blender (https://github.com/ahujasid/mcp-for-blender) lets Claude control the Blender **app** while it is open on a computer. It cannot
run in our cloud chats, which have no Blender window; use `bpy` above there. On the laptop, when the owner wants it:
1. Install Blender from https://www.blender.org/download/ and Claude Desktop or Claude Code.
2. Follow the project's own Quickstart (install `uv`, then `uvx mcp-for-blender setup`), and start the server from the addon's panel in Blender.
3. It lets Claude run code inside Blender: save the .blend file first, leave its telemetry consent box off
   (`DISABLE_TELEMETRY=true` also stops the small anonymous usage record).

Models it downloads from asset sites or AI generators have their own licences: check each one before a monetized video.

## Licences (channels are monetized, this repo is public)
- Videos we make with all of these are ours, commercial use included.
- Manim MIT, Librosa ISC, PixelFX MIT (its gallery font is not: do not copy it), react-three-rapier MIT, Rapier Apache-2.0, Shotcraft Apache-2.0,
  Earshot MIT (what it renders is free for commercial use, no credit; built from public-domain recordings), Soundbox / Mirli app MIT (each model has its own licence, see above).
- Cinetic MIT (its sample music and brand art are not ours: do not use them); Real-ESRGAN program and models BSD-3-Clause.
- Diagram Design MIT, scientific-agent-skills MIT (papers keep their own copyright: quote facts, do not copy figures).
- Blender / `bpy` is GPL and the MCP addon is GPL: that covers the program, not our renders. Never copy their code into this repo.
- Do not use Shotcraft's bundled music (one track has no known source) or its sample videos, screenshots and brand; our music comes from `make_music.py`.

## Updating
Versions are pinned in `scripts/setup.sh` and `remotion/package.json`. Move a pin only after reading the changes and the licence, then run the examples again.

## New skills: scan before install (SkillSpector)
- Before any skill from outside goes into this repo or `~/.claude`: download it to a new folder, run nothing from it, scan that folder (always with `--no-llm`: free, no key),
  then read every HIGH and CRITICAL line in the file itself. A clean scan is a help, not a proof; a red score is not a proof either.
- 2 Jan 2027, our 20 skills: no real threat. Known false alarms: "access token" in the Remotion Mapbox guide (explains where a key goes),
  `exec(open('script.py'))` in channel-inspired-video (reads our own script), and "partial" on very long files (not fully scanned: read those yourself).
