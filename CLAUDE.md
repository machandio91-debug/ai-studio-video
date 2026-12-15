# AI Studio Video: instructions for Claude

This repo is a free, open-source video studio for one creator who runs two YouTube channels
(**@explainerwithmr**: science / "what if" explainers, **@ScaleScope-l3g**: "Money at Scale" Shorts since 15 Dec 2026)
and a Facebook page with DIY / nature Reels. The user writes in Roman Urdu / Hinglish: reply in the same
style, short and clear, with exact steps (they mostly use a phone).

## Hard rules (always)
- **Original content only.** Take a reference video's idea, format and genre, never its script, characters,
  mascots, logos or exact look. Kurzgesagt-like means the *genre* (flat vector, glow, science), not their birds or style copy.
  Their earlier channels were removed for spam / deceptive practices: never help re-upload, copy, mass-post or mislead.
- **Licenses:** channels are monetized. Only use tools/assets that allow commercial use. See `OPEN_SOURCE_REPOS.md`
  (e.g. NOT anything2explainer, MusicGen weights, FLUX.1-dev, OpenMoji share-alike).
- **Facts:** verify numbers before they go in a script; hedge when unsure; list sources in the description.
- **AI disclosure:** realistic AI clips/images → tell the user to turn on YouTube "altered or synthetic" / Facebook "AI info".
- **Secrets:** never ask for keys or tokens in chat. They go in GitHub / Kaggle / Colab Secrets.
- Uploads are **private** by default; the user reviews and publishes.

## Map of the repo
| Path | What it is |
|---|---|
| `studio_agent/` | Daily agent on GitHub Actions: picks a topic, writes, renders, uploads to the right channel (private). Setup in `studio_agent/README.md`. Config `channels.json`, topic queues `queue/*.txt`, memory `state/*.json`. Tests: `python studio_agent/test_agent.py` |
| `.github/workflows/studio-agent.yml` | Runs the agent every day 17:23 PKT, or manually (channel / topic / dry run) |
| `night_studio/` | The video engine: `script_writer.py` (free LLM: Gemini `GEMINI_API_KEY`, Groq `GROQ_API_KEY`, OmniRoute, or Ollama; GitHub Models was retired July 2026), `pipeline.py` (Kokoro voice → clips → edit → music → captions), engines `anim2d` (2D, no GPU), `ltx` / `wan` / `wan22` (AI video, GPU), `stock` (Pexels/Pixabay) |
| `night_studio/anim2d/` | 2D flat-vector templates (`anim.html`) + `icons.py` (Fluent Emoji, MIT, auto-downloaded) |
| `night_studio/animate_images.py` | User photos + motion prompts → real AI clips (LTX / Wan 2.2) → one labeled video with music |
| `night_studio/make_music.py` | Original music from code: `upbeat`, `lofi`, `ambient`, `tension` |
| `night_studio/*.ipynb` | Kaggle / Colab notebooks (free GPU). After editing any source file run `python night_studio/sync_notebooks.py` |
| `docs/OMNIROUTE.md` | Optional OmniRoute gateway (MIT) as script LLM: `--llm omniroute`, env `OMNIROUTE_BASE_URL` / `OMNIROUTE_API_KEY`, falls back to Gemini / Groq |
| `studio_agent/muse_provider.py` | Optional Meta Muse clips via self-hosted muse2api (unofficial: secondary account only) |
| `projects/<name>/` | One folder per photo-to-video project: `photos/`, `prompts.txt`, `labels.txt`, `music.mp3`, caption. See `projects/README.md` |
| `pipelines/` | Hand-made animated videos (canvas + Playwright renderers) from earlier chats, reusable as references |
| `pipelines/venus_video/` | "Journey Down" format (fall through a world layer by layer, descent HUD, two-theories ending). Recipe in its README |
| `ready/<name>/` + `.github/workflows/upload-ready.yml` | Upload a hand-made video (video.mp4 + info.json + thumbnail.jpg) to its channel, private. Keep the mp4 on its own branch |
| `skills/channel-inspired-video/` | Claude skill: original video inspired by a reference channel |

## Common tasks
- **"Video bana do" for @explainerwithmr (any chat):** always use the house style in `docs/EXPLAINERWITHMR_STYLE.md`
  (flat vector, dark space + glowing object, our bubble-diver mascot, "What If / Journey Down" story, bold 2-3 word thumbnail).
  Template: `pipelines/venus_video/`. Ask for the topic first, then render stills to check, then the full video, then upload private via `ready/`.
- **New photo-to-video project:** make `projects/<name>/` like `projects/candle_diy/` (photos 01.jpg…, one prompt and one label per photo,
  `python night_studio/make_music.py projects/<name>/music.mp3 --seconds <5*photos+2> --style upbeat`), push, then the user runs the
  Kaggle notebook cell "🖼️ Animate my photos" with `PROJECT=<name>`. No-GPU preview here:
  `python night_studio/animate_images.py projects/<name>/photos --prompts .../prompts.txt --labels .../labels.txt --engine still --join out.mp4 --music .../music.mp3`
- **Video for a channel now:** GitHub → Actions → Studio Agent → Run workflow (channel, optional topic, dry run first).
  Locally: `python studio_agent/agent.py run --channel scalescope --topic "..." --dry-run`
- **Add topics:** one per line in `studio_agent/queue/explainerwithmr.txt` or `scalescope.txt`.
- **Reference video analysis:** use the vidIQ connector (metadata, transcript, `vidiq_video_watch`), summarize structure, then build an original video.
- **Hand-made high-quality explainer:** follow the pattern in `pipelines/*_video/` (script.py → tts.py Kokoro → lib.js/scenes.js canvas → render.js → ffmpeg mix).

## Working in this environment
- Chromium for Playwright: if the Python playwright version does not match, set `PW_CHROMIUM_PATH` to an installed chrome binary.
- Kokoro models: `~/.cache/kokoro` (auto-downloaded from GitHub releases by `pipeline.ensure_kokoro`).
- Work on a branch, commit with clear messages, push; never commit secrets, `.env`, videos in `agent_output/`.


---

## ScaleScope Shorts plan (from the ScaleScope chat, 30 Nov – 3 Dec 2026)

> ✅ **Decided 15 Dec 2026:** ScaleScope is now **"Money at Scale"** Shorts (money numbers shown at scale; keeps its
> name and format; old comparison videos stay). No financial advice or get-rich claims, add the line "This is just math
> for fun, not financial advice.", every number with source + year, no real people/brands/politics.
> (3 Dec decision "comparison only, not finance" is replaced.) The Studio Agent no longer makes or
> uploads ScaleScope videos (`enabled: false` in `studio_agent/channels.json`). ScaleScope Shorts are built by the daily
> ScaleScope task and uploaded private with `ready/<name>/` + `.github/workflows/upload-ready.yml`.

The comparison-Shorts plan is in `channels/ScaleScope/CHANNEL_PLAN.md`. Read it before any ScaleScope Short.


The owner runs this channel and comes back to ask for new videos. The full plan is in
`channels/ScaleScope/CHANNEL_PLAN.md`. Read it before any video, script, title or thumbnail request.

When the owner asks for a video:
- Reply in Roman Urdu. Write on-screen text, titles and descriptions in English.
- Stay in the niche: "Money at Scale" (since 15 Dec): one money number shown at scale against something familiar. No voiceover; music, SFX and big on-screen text. 20–30 second vertical Shorts with a loop ending.
- Every number must be correct. Note its source in the plan.
- Avoid anything risky (owner's standing request): no politics, religion, war, disputed borders/maps, real people, brand logos or other people's footage/music; drop or mark "~ estimated" any disputed number. When unsure, skip the item and tell the owner.
- Do not make "Why…?" science-fact explainers here: that is the owner's other science channel.
- Prefer ideas from the plan's ideas bank, and mark them done once made.
- If the owner shares new analytics, update the plan and adjust the strategy.
- Before handing over a video, check it against the plan's QA checklist and tell the owner about any problem.
- Do not start a new video unless the owner asks for it, except the daily morning task: every morning the scheduled task builds the next unmade idea, uploads it PRIVATE via `ready/` + upload-ready.yml (once, no duplicates), makes the poll images, and sends everything. The owner checks it in Studio and schedules it.
- Do NOT put Gumroad/book links in any description (owner's request, 2 Dec).
- Commit the updated plan after each session so the next chat continues from it.

Video tools (shared helpers, renderers, audio mixer) live in `channels/ExplainX-T7P/tools/`.
Visual style: flat vector, deep colours with glow (a genre, never a copy of any channel). Use Microsoft Fluent Emoji icons via `tools/fluent.py` (MIT). See the plan's section 2a (viral playbook) and 2b (visual and music guidance); every video follows them.

## Archive: ExplainX - T7P

The earlier science-facts plan is kept in `channels/ExplainX-T7P/CHANNEL_PLAN.md`. Its finished
science videos (Sunset, Ocean, Onion Shorts and the long sunset/Mars/ocean video) can go to the
owner's growing science channel.
