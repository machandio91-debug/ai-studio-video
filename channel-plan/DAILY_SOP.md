# @explainerwithmr – LOCKED DAILY SOP (owner, 15 Dec 2026)

Owner: "Daily isi tarah ka road map leke chalna hai … har cheez creator se dekh kar apply karna hai, har cheez YouTube
algorithm ke mutabiq. Is me koi changing nahi karni; agar changing laazmi ho to kar dena, bus koi galati na ho."

This file is the **exact recipe** that produced Short #16 (Moon 20x) and Long #13 (Gravity doubled) on 15 Dec.
The daily Short task (7:57 PKT) and the WEEKLY Long task (Friday 8:07 PKT, owner 21 Dec: max 1 Long a week) follow it step by step. Order of authority:
**this SOP → GROWTH_STRATEGY.md → VIRAL_PLAYBOOK.md → older notes in the plan file.** Where an old note
(canvas pipelines, alertFrame cover for Shorts, 8–10 min longs) disagrees, this SOP wins.
Change it only if something is broken or YouTube/vidIQ data clearly says so, and then write the change + reason in
the "Change log" at the bottom.

---

## Fixed forever
| | Short | Long |
|---|---|---|
| Publish (PKT) | **3 PM** (`T10:00:00Z`) – owner 20 Dec (was 8 PM) | **10 PM** (`T17:00:00Z`) |
| Length | 35–55 s | 10–12 min |
| Size | 1080×1920 | 1920×1080, < 100 MB (CRF 27) |
| Title | < 45 chars, max 1 emoji, a number, no hashtags | < 60 chars, **no emoji**, a number |
| Cover | BIG HERO `heroFrame` (vertical) on the hook art | A = BIG HERO `heroFrame`; B = SCIENCE ALERT `alertFrame` → `channel-plan/videos/<topic>_long_thumbnail_B.jpg` |
| Music mix | `volume=0.3`, music 14–18 dB under voice | `volume=0.2`, music 18–22 dB under voice |
| Both | sidechain `threshold=0.02:ratio=8 (cliff Short used volume 0.7 + ratio 3 after check_mix):attack=15:release=350`, `loudnorm=I=-14:TP=-1.5:LRA=11`, voice = **owner's own cloned voice** (owner 20 Dec): `narrator.speak('explainerwithmr', sentences, style=hook|calm|suspense, fmt=short|long)` once with all lines; setup per session `python studio_agent/narrator.py setup <Drive file 1ohy_qzIQjRj_PsjQX8250zlo-GHrdeGH>`; style from the vidIQ winner's pace (unsure: Short hook, Long calm), log it; never commit the recording / ~/.cache/voice_clone; setup fails → STOP and tell owner (no Kokoro fallback) |
| Delivery (owner 21 Dec) | Save the vidIQ reference's transcript, run `python channel-plan/tools/ref_pace.py <file> [--short]` → it prints `NARRATOR_STYLE` + `TARGET_WPM`. Speak with that style and tune the sentence gaps to that pace (template `pipelines/air_long/tts.py`, env `NARRATOR_STYLE`, `TARGET_WPM`). We match the reference's PACE and DELIVERY only, never its voice: always the owner's cloned voice. Log style + wpm in the research log. | same |

Niche = space / physics **"What If YOU…"** only. No biology/news topics. Uploads private + scheduled. **ai_disclosure TRUE** (owner 20 Dec: "altered or synthetic" ON for every upload; upload_ready.py sends containsSyntheticMedia=true).
Never: other channels' names in tags, network logos, "LIVE"/"BREAKING NEWS", false claims, Gumroad/books links,
copying any creator's script, art, characters, thumbnail image or title word-for-word.

## Step 0 – start (both tasks)
1. PushNotification "… ban rahi hai …" (texts in the task prompt).
2. `git fetch origin main && git merge --no-edit origin/main` on branch `ccr-1277ad38-ire1at`.
3. **Find the first free day:** `for f in ready/*/info.json` → print `publish_at`. One Short per day. Long: ONE a week, exactly 7 days after the last scheduled Long (take the real date from the "scheduled" rows in research/stats/explainerwithmr.md, see "Picking the publish date" below).
   Build for the first day after the last scheduled one of that type.
4. `studio_agent/channels.json`: explainerwithmr / explainerwithmr_shorts must stay `enabled: false` (tell owner if not).

## Topic test before the script (owner, 29 Dec 2026: "yahi strategy per bane")
The topic passes 3 of 5 (CLAUDE.md "Million-view strategy"): YOU · extreme · one picture · real science · 1M+ proof in our niche.
Put `"strategy": {"passes": [...], "proof": "<link>"}` in `info.json` (preflight checks it). Everything else in this SOP stays.

## Step 1 – vidIQ (≈10 credits per video, already approved by the owner)
- **vidIQ GATE (owner 21 Dec: "vidIQ se laazmi kaam lo, jo instructions diye the")**: no script, voice or render before ALL of these are done and written in the research log line: (1) `vidiq_balance`; (2) Short task: `vidiq_channel_videos` daily check row in DAILY_CHECK.md; (3) the viral reference from `vidiq_trending_videos` / `vidiq_outliers` (link + views + channel size). **Reference rule (owner 21 Dec: "mere channel ke niche se milta julta channel, millions views"):** ONLY a channel in OUR niche (space / physics / "What if YOU…" science animation) and the reference video has **1,000,000+ views** (Shorts and Longs). Search `vidiq_outliers` minViews 1000000, publishedWithin thisMonth → threeMonths → oneYear until one fits; never a smaller or off-niche video. From it we take only pace, hook mechanism and structure; everything else (topic, script, look, mascot, music, voice, schedule) stays OUR own setup; (4) its transcript (`vidiq_video_transcript`) saved and run through `ref_pace.py` → style + wpm; (5) 2 more winners' hooks for the HOOK WORKSHOP. If vidIQ errors or credits < 50: STOP, upload nothing, PushNotification + tell the owner. The report lists every vidIQ tool used.
- **BENCHMARK CHANNELS (owner 21 Dec: "viral, monetized channel ka setup, content hamara")**: our automation copies the SETUP of these
  big earning channels in our niche (checked with vidIQ `vidiq_channel_search` + `vidiq_channel_videos`, 21 Dec 2026). Never their script, characters, look or titles word for word.
  - **Shorts = Beyond the Observable Universe** (2.13M subs, ~1.9B views, est. ~$9K/month, Shorts only). Setup: **15–26 s** (most ~20 s),
    one idea per Short, a **comparison across planets / objects** shown one after another ("What actually rains on each planet?" 20M,
    "The rarest planet ever found" 30M, "How fast is light compared to the universe?" 14M, "Earth has less water than you think" 14M),
    title = plain question or one bold claim, about 3 a week. **Our rule from now on: Short 20–35 s, never over 45 s**, one fast ladder
    (step, step, step, payoff) told as **"YOU" + your body** (our 20 Dec winning test), not "X vs Y" (that series belongs to @ScaleScopeShort).
    Our hook, mascot, look, cloned voice and daily 3 PM slot stay ours (no hashtags in our titles).
  - **Longs = Stargaze** (625K subs, est. ~$15K/month, 1 long every 2 weeks on Friday). Setup: **8–12 min** first-person POV journey,
    title shapes "Falling Into X", "What If X Entered Our Solar System?", "Standing on X" ("What If a Black Hole Entered Our Solar System" 5.0M,
    "Falling Into Saturn" 3.9M, "Standing on the Most Terrifying Planets" 1.4M). Same as our "Journey Down" format: **Long 8–12 min**,
    "YOU" travel step by step, one clear title shape. Our weekly Friday 10 PM slot stays.
  - Each video's research log line names which benchmark it follows.
  - **DAILY BENCHMARK CHECK (owner 21 Dec: "vidIQ rozana in do channels ka check up karega, us hisaab se batayega, baaqi kaam tum"):** every day, first
    thing in Step 1: `vidiq_channel_videos` BOU (short) + Stargaze (long) → one row each in `channel-plan/BENCHMARK_CHECK.md` (newest upload, best of
    30 days, what it tells us) → today's video uses it (topic angle, length, title shape, pace). The owner's report says in 1–2 lines what vidIQ showed and what we changed.
- **Short task (daily check, GROWTH_STRATEGY 0b):** `vidiq_channel_videos` (UCaX29IYNyTNYiLIyiwRW2Ug, short) →
  mark last-7-day videos 🟢/🟡/🔴 vs our median → one row in `DAILY_CHECK.md` (date | subs | best | weakest | niche trend | decision).
- **Viral reference (both, GROWTH_STRATEGY 0):** `vidiq_trending_videos` (format short/long, titleQuery = theme,
  sortBy `recentVphEngaged`, published last ~14–30 days, en). Pick ONE 1M+ (long: 300K+) video from a channel growing now.
  `vidiq_get_images` to study its cover. Copy only the **mechanism** (hook type, counter/ladder, hero layout).
- Write in the plan entry: `Reference: <channel> – <title> (<views>, <date>) – mechanism copied: …`.

## Step 2 – topic
- Short: best = **teaser of a long** that publishes the day before or same day (Related video link). Else GROWTH_STRATEGY §5 Shorts list.
- Long: GROWTH_STRATEGY §5 long list in order (✅ = done), unless the vidIQ reference points to a better topic.
- Not repeated within 4–5 days; check the plan file + Visual log.

## Step 3 – script (`pipelines/<topic>_short|_long/script.py`)
- **HOOK WORKSHOP (owner 21 Dec: maximum effort on the hook, no complaints):** do every step of the HOOK WORKSHOP in
  `channel-plan/HOOK_SYSTEM.md` (study 3 winners' first seconds, 10 hooks, top 3, pick one ≥ 9/10, first-3-seconds check,
  listen to the cloned hook line, stills at 0–3 s, report hook + runner-ups). Old rule kept below for reference:
- **HOOK FIRST (locked 18 Dec):** follow `channel-plan/HOOK_SYSTEM.md`: write 3 hooks from 3 different templates
  (H1 END FIRST / H2 IMPOSSIBLE NUMBER / H3 COUNTDOWN / H4 YOU vs HUGE / H5 WRONG ANSWER / H6 BOLD CLAIM, not the same as the last video),
  run `python3 channel-plan/tools/hook_check.py pipelines/<folder>/script.py [--short]` → only a hook scoring ≥ 9/10 goes to TTS (owner 21 Dec).
  Frame 0 = the thumbnail moment, no fade-in on the first scene, impact on every beat, 0.4 s music drop before the premise line.
  (20 Dec study, HOOK_SYSTEM.md): narration in senses + present tense ("you hear… you feel…"), an everyday anchor for every big
  number, Long: one "Oh. Oh no." deflate re-hook mid-video + chapter titles written as claims; Short: a new picture every 1–2 s.
  Audio: one "sound of the place" layer per scene in audio.py (wind hiss / roar / hum), music nearly stops before the reveal line.
- Short: 7 scenes ≈ hook (≤9 words, "you", danger already on screen) → 4–5 escalation steps each starting with a
  number → twist at ~70% (`docs/STORY.md`: never "Rewind" / "Minute one" at second 4 to 9) → A/B question (= pinned comment) + loop. Subscribe button on the last ~3 s, one spoken line if it fits (`docs/CTA.md`).
- Long: cold open (most dramatic moment + 3 promises, ≤40 s) → rules + open loop → 8–10 ladder chapters (each 45–75 s,
  new number, mini-cliffhanger "but that's not the worst part") → Version 1 vs Version 2 with real studies + years at
  70–80% → promises answered + A/B question. ~1,450–1,600 words ≈ 10.5–11 min.
- **Facts:** put every number + its source/derivation in the header comment of script.py; hedge estimates in the
  narration ("a rough estimate", "around"); sources go in the description. Re-check speed/size claims (e.g. fastest
  spacecraft leaving Earth = New Horizons ~16 km/s) before TTS.

## Step 4 – voice + music
- Copy the latest matching pipeline (Short: `pipelines/moonfall_short/`, Long: `pipelines/gravity_long/`):
  `tts.py, audio.py, mix.sh, page.html, thumb_*.js, fonts/, .gitignore`; `ln -sfn ../mercury_short/models models`.
- `python3 tts.py` (Long: run in background, ~5 min) → `timeline.json` → copy to `remotion/public/<folder>/`.
- `audio.py`: LEVELS per scene key (hook ~0.7–0.8, rising, climax 0.9–1.0, end 0.65), style different from the last
  video (space / mystery / wonder / life), sfx via `find(key, word)` so a renamed sentence never breaks it.

## Step 5 – visuals (REMOTION, both formats)
- New file `remotion/src/videos/<Name>.tsx` + register in `remotion/src/Root.tsx` (Composition + cover/thumb Still).
  Templates: Short `MoonFallShort.tsx`, Long `Gravity.tsx` (beats keyed to words with `w('word')`).
- **Unique look every time**: new palette + art technique + transition + HUD vs the last 5 rows of the Visual log.
- **Speed rule:** no SVG `feTurbulence`/displacement filters (MoonFall long took 1.5 h; Gravity long 13 min without).
  Paper grain = fixed speckles or patterns.
- **Caption zone is sacred:** Long captions sit at the bottom (≈ y 950–1030) → no labels/tags below y ≈ 920.
  Short captions ≈ y 1500–1650 → keep labels out of that band. Long numbers in HUD boxes shrink (≥10 chars → smaller font).
- Diver mascot = cameo with emotion, never the main hero. Every scene draws its full background first.
- `npx tsc --noEmit`, then **stills QA**: render ~13 (Short) / ~26 (Long) frames → contact sheet → fix anything cut,
  overlapping, off-screen or wrong direction (arrows, seesaws) → re-check.
- Render: `npx remotion render <Id> out/<folder>_raw.mp4 --muted --license-key=free-license --concurrency=4
  --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
  (this machine has 4 cores; 6 fails). Long in background.

## Step 6 – mix + final QA
- `./mix.sh` → check: size, duration, `ebur128` I ≈ -14 to -16 LUFS.
- **Music check (always):** render ducked music alone (same volume + sidechain as mix.sh) →
  `python3 channel-plan/tools/check_mix.py narration.wav ducked.wav [--short]` → must say OK (else change volume).
- Final contact sheet from `final.mp4` (every ~3.4 s Short / ~27 s Long) → no overlaps with captions.

## Step 7 – cover / thumbnails
- Short: Remotion cover Still = hook art with a BIG bright hero → `node thumb_hero.js ready/<f>/thumbnail.jpg`
  (`heroFrame` big = 1 number/word, small ≤ 2 words, words never repeat the title).
- Long: thumbnail art drawn **for the thumbnail** (hero 60%+ of frame, bright, size reference + diver emotion,
  bottom-right empty) → A `thumb_hero.js` → `ready/<f>/thumbnail.jpg`; B `thumb_alert.js` (true question answered in the video).
- Look at them. Weak/dark/small hero → redraw before upload.

## Step 8 – upload
- `ready/<f>/`: `video.mp4`, `thumbnail.jpg`, `info.json` {channel, title, description (2 keyword lines; Short teaser:
  "Full video on our channel: <long title>"; Long: chapters from timeline; A/B question; Sources; credit line
  "Animation, script, voice and music made by Explainer with MR. Narration: the creator's own voice, AI-cloned. Original music made with code.";
  max 3 hashtags), tags (Short 8–12, Long 8–15, only this video), "ai_disclosure": true (owner 20 Dec, always), publish_at}.
- Long also: `chapters.txt` + `subtitles_en.srt` from timeline (copy srt to `channel-plan/videos/`).
- `python .claude/skills/video-automation/scripts/preflight.py ready/<f>` must print READY (owner 22 Dec, video-automation skill; it also runs the dry run) → `git add -f ready/<f>` (+ pipeline, remotion src/public,
  channel-plan/videos) → commit → push → dispatch `upload-ready.yml` (folder, dry_run false) → wait → log must show
  `DONE (private) (scheduled to publish …)` + studio link. Never commit the `models` symlink (.gitignore copied).
- Verify any video's status later with the **YouTube – make a video private** workflow, `check_only: true` (changes nothing).

## Step 9 – log + report
- Plan file: `### Video #N` / `### Long Video #N` entry (link, formula, **Hook: H<n> + score**, reference, files, pinned comment) +
  Visual log row (look, heroes, HUD/transition, music style + seed). Mark the topic ✅ in GROWTH_STRATEGY §5 / playbook.
- Commit + push (stop hook needs a clean tree). SendUserFile (Short: video + cover; Long: video + thumbnail A + B + .srt).
- PushNotification "… upload ho gaya: <title>. <date> 3 PM / 10 PM par publish."
- Report in short Roman Urdu: daily check (Short only: kal kya chala / kya nahi / aaj kya badla), what was made,
  formula + reference, new look + music, link, publish day/time, owner steps (Related video for teaser Shorts,
  pinned A/B comment, Long: .srt, Test & Compare B, end screen, playlists), one text Community poll (3 options).

## Change log
- 29 Dec: owner: 3-of-5 topic test added before Step 1 (`studio_agent/strategy.py`). Reason: every new video follows the million-view strategy.
- 15 Dec: SOP created from the working run (Short #16, Long #13). Remotion for both formats; BIG HERO covers;
  long 10–12 min; mix standard; no SVG filters; concurrency 4; caption-safe zones; check_only status workflow.
- 18 Dec: owner asked for much stronger hooks → HOOK_SYSTEM.md (5 templates from 1M+ videos, 10-point score, `tools/hook_check.py`)
  is now part of Step 3; plan entries record the hook template + score; weekly stats rank templates by views per hour.

## Picking the publish date (owner, 25 Dec 2026)
- Take the next free day from the REAL YouTube schedule: the "scheduled ..." rows in `research/stats/explainerwithmr.md`
  (run the Channel Stats workflow first if the file is older than a day). Never from `ready/*/info.json` or a date written in a prompt.
- Short: next free day, 3 PM PKT (`T10:00:00Z`). Long: exactly 7 days after the last scheduled Long on YouTube, 10 PM PKT (`T17:00:00Z`).
- After any re-time, check "Altered or synthetic" is still ON (`ai_on_ids` in the "YouTube - stop or re-time" workflow).
- Subtitles: put `subtitles.srt` in the `ready/<f>/` folder; upload_ready adds it as English captions (also with `"video_id"` for a video already uploaded).
