# AI Studio Video: instructions for Claude

This repo is a free, open-source video studio for one creator who runs two YouTube channels
(**@explainerwithmr**: science / "what if" explainers, **@ScaleScopeShort**: "Money at Scale" Shorts, money numbers shown as size comparisons,
**@NeonPulse2D** (new 23 Dec 2026): health & fitness myth-vs-fact Shorts in black + neon line art, playbook `channel-plan/neonpulse2d/PLAYBOOK.md`)
and a Facebook page with DIY / nature Reels. The user writes in Roman Urdu / Hinglish: reply in the same
style, short and clear, with exact steps (they mostly use a phone).

## Everything in one place (owner, 2 Jan 2027): read `docs/STUDIO_INDEX.md` at the start of every chat
Every repo, tool, method and rule file we have, with the step of a video where it is used. It only points: each channel keeps its own category, voice, plan and schedule.
Add a new tool there too. Use a tool only when a scene needs it, never all of them in every video.

## Hard rules (always)
- **Original content only.** Take a reference video's idea, format and genre, never its script, characters,
  mascots, logos or exact look. Kurzgesagt-like means the *genre* (flat vector, glow, science), not their birds or style copy.
  Their earlier channels were removed for spam / deceptive practices: never help re-upload, copy, mass-post or mislead.
- **Licenses:** channels are monetized. Only use tools/assets that allow commercial use. See `OPEN_SOURCE_REPOS.md`
  (e.g. NOT anything2explainer, MusicGen weights, FLUX.1-dev, OpenMoji share-alike).
- **Facts:** verify numbers before they go in a script; hedge when unsure; list sources in the description.
- **AI disclosure:** @NeonPulse2D: always `"ai_disclosure": true`, every video (owner, 2 Jan 2027). Everywhere: realistic AI clips/images → tell the user to turn on YouTube "altered or synthetic" / Facebook "AI info".
- **Secrets:** never ask for keys or tokens in chat. They go in GitHub / Kaggle / Colab Secrets.
- Uploads are **private** by default; the user reviews and publishes.
- **Never mass-produced / repetitive (owner, 18 Dec 2026):** every channel has its OWN narrator voice
  (`voice` in `studio_agent/channels.json`: explainerwithmr `am_michael`, ScaleScope `bm_george`, Desert `af_heart`, NeonPulse2D `af_bella`; get it with
  `content_rules.voice_for(channel)`, never hard-code another channel's voice). No Short + long on the same topic, max 2 uploads a day
  per channel, vary title shapes, no emoji / `#shorts` / clickbait in titles, no "shorts" tag on long videos, only our own footage.
  `studio_agent/content_rules.py` checks this and `upload_ready.py` refuses an upload that breaks it.
- **Owner's voice on @explainerwithmr (owner, 20 Dec 2026): every @explainerwithmr video (Short AND long, any chat, any style)
  is narrated in the OWNER'S OWN cloned voice, not Kokoro.** Everything else (style, format, schedule) stays as it is.
  In every tts.py use `narrator.speak(CHANNEL, sentences)` (`studio_agent/narrator.py`): it gives the cloned voice where
  `channels.json` has `"voice_clone"` (only explainerwithmr for now) and the channel's Kokoro voice everywhere else.
  **Facebook Pages too (owner, 21 Dec 2026): all 3 FB Pages' Reels use the same cloned voice** (`facebook_pages.json`
  `"voice_clone"`, `reels/tts.py` with `PAGE` in script.py; narrator name `fb1`..`fb3`). Same setup, same "never Kokoro" rule.
  Reel description gets "Narration: the creator's own voice, AI-cloned." and `"ai_disclosure": true` (AI info ON).
  One-time setup per new chat (~5 min): download the owner's private recording from Google Drive with the Drive connector
  (`download_file_content`, file id in `narrator.DRIVE_FILE_ID`, "clone k liye.mp3"), then
  `python studio_agent/narrator.py setup <file.mp3>`. If it can't be set up, STOP and tell the owner; never fall back to Kokoro.
  **The repo is public: never commit, upload or share the recording, `~/.cache/voice_clone/` or any voice embedding.**
  **Delivery style (same voice), chosen by Claude for every video:** `narrator.speak(..., style=, fmt=)`:
  `hook` (fast, energetic), `calm` (teaching), `suspense` (slow, dramatic). Match the delivery of the vidIQ winner studied in
  roadmap step 4 (never its voice); unsure = `hook` for Shorts, `calm` for longs. Write the style in the research log line.
  **American accent (owner, 21 Dec 2026):** default `ACCENT='us'` in narrator.py: an American Kokoro voice (am_michael) says the line,
  then ChatterboxVC (MIT) converts it into the owner's voice. Still the owner's cloned voice, not plain Kokoro. `NARRATOR_ACCENT=own` = old direct clone.
  Uploads keep "altered or synthetic" ON (cloned voice). Chatterbox (MIT) + faster-whisper (MIT): every line is checked
  by speech recognition; read any "WARNING: best take only" line and listen/fix before upload.
- **Subscribe / Follow at the end (owner, 27 Dec 2026):** every new YouTube video (all channels, Short and long) shows our Subscribe button at the end,
  every Facebook Reel a Follow button, and the narrator says ONE short line in our own style when it fits (new words every video, tied to its topic).
  Follow `docs/CTA.md`; `info.json` needs `"cta": "<spoken line>"` or `"button only"` (preflight checks it).
- **Work like a real creator, not a content farm (owner, 18 Dec 2026).** Every video is made one at a time, with care:
  1. Topic: check the channel's last 14 days (`research/stats/<channel>.md`) so it is new for this channel; check it fits the channel's niche.
  2. Script: written for this one video, facts checked, sources listed; no copy-paste lines from earlier videos.
  3. Title: written by hand for a viewer, plain words, no emoji, no `#shorts`, no clickbait; it must match what the video shows.
     Run `python studio_agent/content_rules.py "<title>" <channel>` before you put it in `info.json`.
  4. Description: what this video is about in 2 lines, sources, AI note, max 3 hashtags at the end. Not a template pasted for every video.
  5. Video: watch the stills / a preview yourself before upload (wrong text, broken frames, bad audio = fix first).
  6. Fewer, better videos: if a video is not good enough, do not upload it. Never batch-make several videos on one template in one go.

## YouTube algorithm fixes (owner, 19 Dec 2026): apply to EVERY new video, in every chat
From the channel review (`research/stats/*.md`): Shorts get the views, long videos and look-alike titles do not.
- **Check every title first:** `python studio_agent/content_rules.py "<title>" <channel> [--long]` must say OK.
  It now BLOCKS: emoji (also ⏱ ⏳), `#` in titles, clickbait, the same topic as a Short or long in the last 14 days,
  the same opening as 3 of the last 5 titles ("What If..." every day), and ScaleScope titles that are not a question or "X vs Y".
- **@explainerwithmr:** Shorts are the engine. Long video max 1 a week, on a topic with NO Short in the last 14 days
  (no Black Hole Short + Black Hole long). Mix title openings: Why / How / a number / "X vs Y" / What If.
- **@ScaleScopeShort:** one series, "X vs Y: who wins?" scale battles (animals, space, buildings, money). Title = question or "vs", ≤50 characters.
- **@NeonPulse2D:** Monday to Saturday 1 Short a day, Sunday 1 long (4 to 6 min) and no Short (owner, 2 Jan 2027; trial of 3), all 11 PM PKT; health safety rules in its playbook; `content_rules` blocks cure / detox / "lose X kg in Y days" titles.
- **Desert Crops World:** 1 Short every 2 days, question title, real process (see roadmap). Views fell to ~0 since 3 Dec: fewer, better Shorts.
- **Titles already on YouTube:** fix them with `studio_agent/retitle.py` (list in `research/title_fixes.json`, workflow
  "YouTube - stop or re-time" with `fixes_file`, dry run first). Only the title changes.

## No look-alike videos (owner, 28 Dec 2026): every YouTube channel, every chat
YouTube judges the whole channel; one template repeated can cost the monetization. Checked by `studio_agent/variety.py` (upload stops, preflight says NOT READY).
- **Before planning:** `python studio_agent/variety.py <channel>` + the newest `research/risk/*.md`. Pick a story, look and length the last videos did not use.
- **`info.json` needs** `"variety": {"structure", "ending", "look", "music"}` (music = style + seed or key + speed, never one of the last 5): write what the video really does. Not twice in a row the same structure,
  "A or B?" ending at most 1 of 3, a new look each time, not the same length again and again, no cover on the same template. Never fill in a false value to pass.
- **@ScaleScopeShort:** the old news-bar cover and layout (`ss_news.news_wrap`) is retired. One growing picture per video, new setting each time. Money sums at most
  1 a week (owner, 25 Dec); the channel is size and speed comparisons: animals, space, sea, nature. 3 to 4 good videos a week: no good idea today = no video today.
- **@explainerwithmr:** the numbered ladder is one format of many; mix one question, story, before / after. **@NeonPulse2D:** not always red myth → study → green fix; never a doctor-like character.
- **Make videos private / change an About text:** `studio_agent/channel_care.py` with a JSON file, workflow "YouTube - stop or re-time" → `care_file` (dry run first). `care_file=list` shows every upload.

## Million-view strategy (owner, 29 Dec 2026): every NEW video, every channel, every chat (new and old)
Owner: "abhi se jo ban gai hai to theak, ager nahi bani to is strategy per video bane". Full research + reasons: `research/BIG_CHANNEL_STRATEGY_2026-12-29.md`.
Videos already made, uploaded or scheduled stay as they are. Everything not yet made follows this, ON TOP of the locked SOPs and rules above (they still win where they are stricter).
1. **Topic test 3 of 5** (at roadmap step 5 / skill step 1): YOU in the story · extreme (biggest / deadliest / fastest / world without X) ·
   one picture explains it (size comparison, countdown, descent) · real science with sources · proven demand (a 1M+ vidIQ outlier in our niche).
   Under 3 = pick another topic. No existential essays, no medical / drug claims.
2. **Series from our own winners:** a video at 3x+ our usual views (`research/stats/<channel>.md`) becomes a series with a new subject each time,
   in a playlist, next episode on the end screen. `variety.py` still applies: never two episodes back to back, max 1 in 3 videos.
3. **Titles:** mix superlative ("The Deadliest Place in Our Solar System"), feeling ("Something Strange Is Happening Inside Uranus"),
   YOU question, "X vs Y". Must match the video; `content_rules.py` must say OK.
4. **Watch time:** on channels that make long videos (@explainerwithmr, and @NeonPulse2D on Sundays since 3 Jan 2027, 4 to 6 min; Shorts-only channels stay Shorts-only), one strong long video a week (8–12 min) beats many weak ones; Shorts bring subscribers and point to the long series, never repeat it.
5. **Trust:** sources in every description, hedge, mysteries marked as mysteries.
6. **Never:** their clips / characters / logo / music / script, "Kurzgesagt" or another channel's name in titles or tags, look-alike template videos,
   more than 2 uploads a day, a title or thumbnail the video does not deliver, bought views / sub4sub.
- **Checked before every upload:** `info.json` needs `"strategy": {"passes": [3+ of "you","extreme","picture","science","demand"], "proof": "<link of the 1M+ video>"}`;
  `preflight.py` says NOT READY without it (`studio_agent/strategy.py`). List only what is true. Applies to YouTube and Facebook.
- **Log it:** the research line of every video gets `Strategy: <score>/5 (<which 3+>)`, and `series: <name>` when it is an episode.
- Millions of views are the aim, not a promise: this raises the odds; the stats decide what to repeat.

## YouTube money rules (owner, 2 Jan 2027: "Rules setup mein likho"): every YouTube channel, every chat
Read from YouTube's own Help pages; full list, AI label, applying and appeal: `docs/YPP_RULES.md`. Read it before planning a channel, a clean-up or an application.
- **From 1 Feb 2027 a new channel needs 1,000 subscribers + 8,000 watch hours (365 days) or 20M Shorts views (90 days).** Shorts feed views give no watch hours, so the
  weekly long videos of @explainerwithmr and @NeonPulse2D matter most. The 500-subscriber tier is not open in Pakistan. Never tell the owner the old 4,000 / 10M numbers.
- **Earns nothing:** template look-alikes, same situation with the same outcome, others' material with little change, shock or sad tricks (animals in danger as a series),
  an AI "doctor" or money / law expert giving advice, bought views.
- **Applying:** clean up first, then apply; during the month of review delete nothing and change no titles in bulk.
- **Community rules, strikes, copyright, health, AdSense, API (all read 2 Jan 2027): section 7 there.** Shortest version: new music, pictures and script every video;
  say the danger inside the video, not only in the description; health and weight rules for @NeonPulse2D; the same idea never on two of our channels within 30 days;
  a claim blocks a Short of 1 to 3 min; retention numbers are private: never post them publicly.
- Earlier removed channels are an open risk (section 6 there): the owner checks the old e-mails before applying; never suggest a way around it.

## SHIP / FIX / KILL before every upload (owner, 29 Dec 2026: "jo zaroorat k mutabiq hain wo laga do"): every NEW video, every chat
- Watch the finished mp4 and the cover once, then write `"gate"` in `info.json`: `click`, `cover`, `opening`, `promise`, `only us` (Long also `payoff`), each
  `"PASS: <what you saw>"` or `"FAIL: <exact change>"`. `preflight.py` says NOT READY until all pass (`studio_agent/ship_gate.py`). Be honest: a false PASS helps nobody.
  FIX = repair and look again. KILL = no small repair helps: new idea, or no video today. Page 4 (the finished YouTube Short) is exempt; videos already made stay.
- **Hook score, every channel and Page (owner, 31 Dec 2026):** write 10 first lines, choose by the first picture, follow `docs/HOOKS.md`. `info.json` needs `"hook"`
  (`studio_agent/hook_score.py`, 9 of 10; preflight also measures the movement of the first 2 seconds). One big moving thing at second 0, a plain first line, a new picture with the first fact by second 6.
- **Story after the hook, every channel and Page (owner, 1 Jan 2027: "han laga do"):** follow `docs/STORY.md`. 25 of our 26 measured Shorts lose viewers at second 4 to 9. Something true at stake,
  the next thing starts before the last one is over (first at second 3 to 7, then at most every 9 s), one turn where the guess is wrong, the end meets the start. Never "Rewind" / "Day one" after the hook.
  `info.json` needs `"story"` (`studio_agent/story_score.py`, in preflight).
- **Retention graph from the owner, or "log kahan chhor rahe hain":** skill `viral-research` part C. **Reviewer View** (monthly, and before a monetization request): part D.

## The upload itself checks every rule (owner, 2 Jan 2027: "kal se usi hisaab se uploading hogi"): all YouTube channels
- "Upload Ready Video" runs the newest `preflight.py` from main before it uploads: title rules, 14-day topic, max 2 a day, sources, AI label, hook, story, gate, music, look,
  search words, playlist, subtitles. One problem = nothing is uploaded. Fix the video or `info.json` honestly; never fill in a false value to pass, never upload another way.
- **Binding for every chat (owner, 2 Jan 2027: "pabandi lagu kar do").** Every chat sees the short list of `studio_agent/start_rules.py` when it starts (`.claude/settings.json`).
  The old daily agent cannot upload to our three channels any more (dry run only): "Upload Ready Video" is the only way up. It also opens every source link: a page that does not exist stops the upload.
  No chat weakens a rule, limit or test to get a video through; such a change needs the owner's yes.
- **No video may need to be hidden later (owner, 2 Jan 2027).** The reasons for 30+ hidden videos are now checked BEFORE the upload, on the finished file, not on what the chat wrote:
  `same_check.py` listens for the same music and looks for the same layout as the channel's last 8 videos; `fact_check.py` needs `"facts": [{"say", "source"}]` for every spoken number,
  record and "safe" line (open the source and read it, never from memory); `content_rules.py` also blocks the same idea on two of our channels within 30 days.
  Every day before the videos go public the Facebook chat looks at each scheduled one with fresh eyes; what it finds is fixed while the video is still private.
- A machine cannot see everything: `docs/YPP_RULES.md` (spam, copied material, children, shock, health and money advice) is still read by the chat for each video.

## Search help on every upload (owner, 31 Dec 2026: "teeno cheezen laga do, auto"): every NEW YouTube video, every chat
`studio_agent/seo.py`, checked by `preflight.py` (NOT READY without it), done by the upload itself:
- `info.json` needs `"search"` (2 to 6 words people really type; use them naturally in the first 150 characters of the description and as a tag),
  `"playlist"` (one name from `playlists` in `studio_agent/channels.json`, the one that truly fits; a new name goes in that file first) and
  `"timeline"` (path of the video's `timeline.json`; `"no speech"` for a video with music only).
- preflight writes `ready/<f>/subtitles_en.srt`: **commit it with the video** (`git add -f` if needed). The upload adds the subtitles and the playlist.
- A `::warning::` in the upload log = that step failed, the video itself is up. Never upload again: put `"video_id"` in `info.json` and run the workflow once more.
- No keyword stuffing: one search phrase, plain sentences. The hook and the watch time still matter most.

## What runs by itself (owner, 19 Dec 2026): the rules above are built into every automatic job
| When (PKT) | Job | What it does + which rules it applies |
|---|---|---|
| Every day ~7:47 AM | **Facebook Pages** workflow (`stats`) | Page + Reel numbers → `research/stats/facebook.md` |
| Every day 8:39 AM | **"Daily Facebook Reels"** scheduled task (Claude session) | 1 new Reel per Page (owner's cloned voice, new topic from `reels/LOG.md`, facts checked, stills checked) → scheduled 7 PM. Branch `fb-reels-videos`. Don't make a second one in another chat |
| Odd dates ~8:13 AM | **Desert Daily Short** | `content_rules.check` (full rules) before upload, else it stops |
| Every day ~8:17 PM | **Channel Stats** + **title check** | stats → `research/stats/<channel>.md`; `title_audit.py` removes emoji / #hashtags from titles by itself and lists titles that need a hand-written fix in `research/stats/title_audit.md` |
| Every upload | **Upload Ready Video** / Studio Agent | `content_rules.check` blocks a title or upload that breaks the rules |
- **Start of every YouTube chat:** read `research/stats/title_audit.md`; if it lists titles, write new ones (for the viewer), add them to
  `research/title_fixes.json` and run the "YouTube - stop or re-time" workflow with `fixes_file` (dry run first).
- **YouTube tokens** need the scopes `youtube.upload youtube.readonly youtube.force-ssl yt-analytics.readonly` (force-ssl = edit titles, yt-analytics = retention report). New tokens on
  19 Dec 2026 for all 3 channels. If a job says `invalid_grant`, the user makes a new token (`studio_agent/README.md` step 4B).

## Map of the repo
| Path | What it is |
|---|---|
| `studio_agent/` | Daily agent on GitHub Actions: picks a topic, writes, renders, uploads to the right channel (private). @explainerwithmr also gets a daily Short (`explainerwithmr_shorts`, queue `queue/explainerwithmr_shorts.txt`). Setup in `studio_agent/README.md`. Config `channels.json`, topic queues `queue/*.txt`, memory `state/*.json`. Tests: `python studio_agent/test_agent.py` |
| `.github/workflows/studio-agent.yml` | Runs the agent every day ~9 AM PKT (cron 03:53 UTC); uploads private and scheduled public at `publish_time` (20:00 PKT) in channels.json, or manually (channel / topic / dry run) |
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
| `studio_agent/channel_stats.py` + `.github/workflows/channel-stats.yml` | Free daily stats for every channel (YouTube Data API, existing tokens): views/hour and "vs usual" per video → `research/stats/<channel>.md` |
| `studio_agent/retention.py` → `retention/<channel>.md` in the private repo `studio-private-reports` (`add_repo`, access read) | Every evening (Channel Stats job): where viewers leave, second by second, with the words said there. **Read it before a new script** (skill `viral-research` part C). Needs a token with `yt-analytics.readonly` |
| `studio_agent/decisions.py` → `decisions/status.md` in the private repo `studio-private-reports` | Every evening: what YouTube did to our videos by itself (rejected, blocked in countries, 18+, made for kids, gone). Never copy it into this public repo. Strikes, warnings, monetization decisions and the AI label are not in it: Studio + e-mail only |
| `ready/<name>/` + `.github/workflows/upload-ready.yml` | Upload a hand-made video (video.mp4 + info.json + thumbnail.jpg) to its channel, private. Keep the mp4 on its own branch |
| `studio_agent/facebook.py` + `.github/workflows/facebook.yml` | Facebook Pages (3). Secrets `FB_PAGE_ID_1..3` + `FB_PAGE_TOKEN_1..3` (never-expiring Page tokens). **stats** = daily Page + Reel plays/reach/likes → `research/stats/facebook.md` (needs `read_insights` for plays); **check** = find + test every Page (names saved in `studio_agent/facebook_pages.json`); **upload** = `ready/<folder>` with `info.json` `{"facebook_page": "1", "description": ...}` → Reel as DRAFT (or scheduled with `"publish_at": "...Z"`), the user reviews and sets "AI info". Reels source: `reels/` |
| `.claude/skills/film-styles/` | **99 film looks made in code** (Lemo-Opuscar library, added 25 Dec 2026 on the owner's ask). `scripts/setup.sh` downloads it to `~/lemo-opuscar`; use a style's look, never commit their guides here (CC BY-NC, public repo). For FB Reels and new projects; the YouTube channels keep their locked house styles unless the owner asks |
| `.claude/skills/film-styles/` (C++ part) | **630 real-3D looks** (clay, origami, felt, woodblock, voxel; petergpt/cpp-3d-styles, MIT, added 1 Jan 2027). Free, no GPU. **Owner: every chat uses it when a scene needs it** (3D / handmade picture explains it better, or the last videos look alike): one scene of 3 to 8 s, our own subject, never their characters. `scripts/setup_cpp.sh`, `scripts/cpp_shot.py`, example `cpp/clay_planet.cpp` |
| `.claude/skills/viral-research/` | **Winner study + risk check** (owner, 28 Dec 2026): how a viral video is built (beats, title formula, thumbnail pattern) on our own vidIQ plan, max 25 credits a study, only when needed. `scripts/risk_check.py <channel>` = free repetition check. Also: retention check (part C) and Reviewer View (part D). **Before planning a new YouTube video read the newest `research/risk/*.md`** and apply its fixes for that channel |
| `.claude/skills/studio-tools/` | **Extra tools, set up and tested** (owner, 25 Dec 2026): Manim, Blender (`bpy`), Librosa beat sync, PixelFX, Rapier physics in Remotion (`bakedPhysics.tsx`), Video Shotcraft, Earshot (sound effects from words), Soundbox / Mirli (AI sounds + music, slow without GPU), Cinetic (motion design guide), Upscale (sharper photos), Diagram Design (54 diagram layouts), Paper Lookup (the study behind a fact), SkillSpector (**scan every new skill from outside before installing it**); Blender MCP on the laptop only. Optional, for a scene that needs it; house styles, voices and schedules stay. `scripts/setup.sh <tool>` installs to `~/studio-tools` |
| `skills/channel-inspired-video/` | Claude skill: original video inspired by a reference channel |
| `research/BIG_CHANNEL_STRATEGY_2026-12-29.md` | Why Kurzgesagt and new 2026 breakout channels get millions of views (vidIQ data), and our safe version: 3-of-5 topic test, series from our own winners, title shapes, fastest safe road to YPP, risk list. Its summary is the "Million-view strategy" rule above |
| `channel-plan/HOOK_SYSTEM.md` + `channel-plan/tools/hook_check.py` | LOCKED hook rules for every @explainerwithmr video (5 templates, 10-point score, checker run before TTS) |
| `remotion/` + `.claude/skills/remotion-*` | **Remotion** (React video framework, Free License: individual / up to 3 people, commercial OK). Template project with Kokoro-timeline captions, mascots, `CyberDemo` example. Official Remotion agent skills auto-load in every chat. GitHub workflow **Remotion Render** |

## Common tasks
- **Any video for any outlet (owner, 22 Dec 2026):** use the `video-automation` skill (`.claude/skills/video-automation/`, auto-loads in every chat):
  it routes @explainerwithmr / @ScaleScopeShort / the 3 FB Pages to their playbook, runs the 8 steps with the human checks and stop rules,
  and `python .claude/skills/video-automation/scripts/preflight.py ready/<f>` must say READY before any upload.
- **Daily roadmap (all chats, all channels):** follow `docs/DAILY_ROADMAP.md` every day: vidIQ outliers → keywords → winner's structure → original script → scored title + thumbnail (algorithm checklist) → Remotion video → private upload → log in `research/<channel>.md`. Each channel uses its own playbook there. Don't change the roadmap unless truly needed; log any change.
  **Owner's standing yes (21 Dec 2026):** every chat runs its own channel/page on its own: take the idea from vidIQ, make the video
  and upload it (private + scheduled, as today) without asking for a topic OK. Ask only when something cannot be undone or breaks a hard rule.
- **Follow what is going viral, fully (owner, 21 Dec 2026):** pick ideas from vidIQ outliers with millions of views in the channel's niche
  (`vidiq_outliers`, this month) and keep the WHOLE winning formula: the idea, hook, story structure, length, pacing, title shape,
  thumbnail style. Do not water it down or drop parts of it. Only these stay ours, by law and YouTube policy: our own script words,
  our own visuals / footage / voice (never their clips, characters or logos), and the hard rules above (no emoji / `#shorts` / clickbait lies in titles).
- **Remotion first (all chats):** for every NEW hand-made video, short, intro, thumbnail animation or motion graphic, build it in `remotion/`
  (read `remotion/README.md`, follow the `remotion-best-practices` skill), keep our Kokoro voice + original mascots/styles, render with `--license-key=free-license`.
  In this cloud sandbox add `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (remotion.media is blocked).
  Older canvas pipelines (`pipelines/*`) stay as references; the daily agent keeps its own engine until it is moved.
- **@explainerwithmr daily Short + Long (locked, owner 15 Dec):** follow `channel-plan/DAILY_SOP.md` step by step (vidIQ check + viral reference, Remotion, BIG HERO covers, mix check, caption-safe QA, upload). It overrides older notes.
- **@explainerwithmr automation (owner, 21 Dec 2026: "jo bhi bane aaj k baad isi instruction k tour per bane", ALL chats, new and old):**
  every @explainerwithmr Short and Long follows `channel-plan/DAILY_SOP.md` Step 0 → 9, including:
  - **vidIQ GATE first** (no script/voice/render before): `vidiq_balance` → (Short) `vidiq_channel_videos` daily check row in
    `channel-plan/DAILY_CHECK.md` → viral reference → its `vidiq_video_transcript` saved → `python channel-plan/tools/ref_pace.py <file> [--short]`
    (NARRATOR_STYLE + TARGET_WPM) → 2 more winners' hooks. vidIQ error or credits < 50 = STOP, upload nothing, tell the owner.
  - **Reference rule:** only a channel in OUR niche (space / physics / "What if YOU…" science animation) with a **1,000,000+ view** video
    (`vidiq_outliers` minViews 1000000, thisMonth → threeMonths → oneYear). Take only pace, hook mechanism, structure.
  - **Benchmark channels (setup only, never their script/look/titles):** Shorts = **Beyond the Observable Universe** setup:
    **20–35 s (never over 45 s)**, one idea, fast ladder (step, step, step, payoff) told as "YOU + your body", plain question or bold-claim title.
    Longs = **Stargaze** setup: **8–12 min** first-person "YOU" journey step by step, one clear title shape ("Falling Into X", "What If X Entered…", "Standing on X", in our words).
    Log "Benchmark: BOU / Stargaze" in the research line.
  - **Hook workshop** (`channel-plan/HOOK_SYSTEM.md`): 10 hooks, pick ≥9/10 with `channel-plan/tools/hook_check.py`, first-3-seconds check, stills 0/0.5/1/2/3 s. Weak hook = no upload.
  - **Voice:** owner's cloned voice, American accent (do not set NARRATOR_ACCENT); every line whisper-checked, retake clipped starts. Templates:
    `pipelines/cliff_short/` (Short), `pipelines/air_long/` (Long). Mix check `channel-plan/tools/check_mix.py` (Short 14–18 dB under speech, Long 18–22 dB).
  - **Schedule (never change by yourself):** Short publishes next day 3 PM PKT (`T10:00:00Z`); Long weekly Friday 10 PM PKT (`T17:00:00Z`), 7 days after the last Long.
    `"ai_disclosure": true`, description line "Narration: the creator's own voice, AI-cloned.", give the owner the Studio link to tick "Altered or synthetic".
  - Only the session that owns the daily scheduled tasks ("explainerwithmr daily Short", "WEEKLY LONG") makes the daily videos; another chat asked for
    an @explainerwithmr video follows these same rules and checks `research/explainerwithmr.md` + `ready/*/info.json` first so it never doubles a day.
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
