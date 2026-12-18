# Daily roadmap (every chat, every channel)

The user's fixed way of working, set after vidIQ was added. **Follow it every day, for every channel.**
Don't change it. Change something only when it is truly needed (a tool or policy changed, or it broke), and when you do,
write one line in "Change log" at the bottom with the date and the reason.

Core idea: **look at what is working for creators in the same niche (vidIQ) → make an ORIGINAL video on that demand →
package it for the YouTube algorithm.** Take the idea and format; never take a script, title, thumbnail, characters or look.

---

## 1. The daily loop (same steps for every channel)

| # | Step | How | vidIQ cost |
|---|---|---|---|
| 1 | **Check credits** | `vidiq_balance` | 0 |
| 2 | **What's working now** | `vidiq_outliers` (keyword = channel seed, `publishedWithin: thisMonth`, right `contentType`). Pick videos with a high breakout score from small/medium channels | 5 |
| 3 | **Search demand** | `vidiq_keyword_research` on the chosen topic (`research` mode; `questions` mode for hook ideas). Prefer high volume + low competition | 5 |
| 4 | **Study the winner's structure** | `vidiq_video_transcript` of the best outlier. Note ONLY the structure (hook length, chapters, payoff). Never reuse its lines | 5 |
| 5 | **Pick the topic** | Must fit the channel niche, have demand, and be new for us (check `studio_agent/state/` + the queue so we don't repeat) | 0 |
| 6 | **Script + facts** | Our own script in the channel's format. Verify every number, hedge when unsure, list sources | 0 |
| 7 | **Packaging (algorithm)** | 3 title options → `vidiq_score_title` on the best 1-2 → pick. Thumbnail 2-3 words, NOT repeating the title. Description: hook line, chapters from 0:00, sources. 8-15 honest tags, ≤3 hashtags. Check with `python skills/youtube-video-packager/scripts/check_package.py package.json` (format in that skill's SKILL.md) | 5-10 |
| 8 | **Make the video** | **Remotion** (`remotion/`, see README) + Kokoro voice + the channel's style. Show stills first, then the full render | 0 |
| 9 | **Upload private (Claude does it)** | Claude itself pushes `ready/<name>/` (mp4 on its own branch) and starts **Upload Ready Video** (or the Studio Agent) with `gh api .../actions/workflows/<file>/dispatches`, then watches the run until it finishes and checks the log: right channel, privacy = private, video link. On failure: read the log, fix, run again. The user only reviews and publishes. AI-realistic clips → tell the user to turn on "altered or synthetic" | 0 |
| 10 | **Log it** | Add one line to `research/<channel>.md`: date, topic, keyword, outlier it was inspired by (link), title, result later | 0 |

**Claude does the checks itself:** vidIQ research and credits (steps 1-4, 7), GitHub (workflow runs, logs, upload result).
Don't ask the user to check these. **Only one question to the user:** OK the topic before step 8 (they said: no video until they say so).
After upload, give them the private video link + title/description/tags to review.

Weekly (Sunday, one time per channel): `vidiq_similar_channels` (niche mode) to refresh the competitor list,
`vidiq_title_thumbnail_wins` for packaging lessons. After 48 h on each upload: check its views vs channel average
(free **Channel Stats** workflow → `research/stats/<channel>.md`, runs daily for every channel; vidIQ analytics only for the one channel connected there) and write the result in the log.

### Credit budget
2,000 credits / month (renews on the 14th) ≈ **65 a day**. Most research calls cost 5.
- Daily per channel: steps 2 + 3 + 4 + 7 ≈ **20 credits**. 3 active channels ≈ 60 a day.
- Weekly extras ≈ 10 per channel.
- Never use paid vidIQ generation (video, voice, thumbnails, music). We make those free (Remotion, Kokoro, `make_music.py`).
- Quote the cost before an unusual call. If the balance gets below 300 before the reset, do only steps 2 + 7.

---

## 2. Channel playbooks (each runs on its own niche)

### @explainerwithmr: science / "What If" (long, daily) + daily Short
- **Seeds for outliers/keywords:** what if, space, planets, black hole, universe, human body, virus, evolution, biology, climate, history of science.
- **Channel keywords (already set on YouTube):** Science, universe, space, black hole, life, virus, climate, history, education, evolution, biology, humanism.
- **Format:** "What If / Journey Down", 7-9 min, house style in `docs/EXPLAINERWITHMR_STYLE.md` (flat vector, dark space, glowing object, bubble-diver mascot).
- **Short:** one 30-50 s vertical "what if" per day from the same research (`contentType: short` in outliers). Queue `studio_agent/queue/explainerwithmr_shorts.txt`.
- **Short format = "Doubles Every Second" (chosen 2026-12-18 from vidIQ outliers):** one thing doubles (or halves) every
  second / day, and a big on-screen **counter** ticks with it (`×2`, `SEC 13`, the real size or speed). Every stage names a real,
  checkable milestone ("13 s: escape velocity"). Hook = the start value + the rule in the first 2 s; payoff = the impossible last
  step and what physics says really stops it. Inspired by the genre only: Shorts like "2× longer every second" (1.6M views,
  6.5K-sub channel) and "100x gravity for 10 years" (23K views in a day, 84 subs). Never reuse their subject, words or look.
  Our winners so far fit this (sink 11 km: 503 views, Earth shrank 1%/day: 95 views in 10 h). Topics with checked numbers
  are at the top of the Shorts queue.
- **Thumbnail:** 2-3 huge white words + orange number pill + red arrow.
- **Publish:** 20:00 PKT (scheduled from `channels.json`).

### @ScaleScopeShort: "Money at Scale" Shorts (name stays ScaleScope)
- **Why:** all its early videos are size-comparison Shorts and the best ones got ~1,200 views (Earth vs biggest star, fastest animal).
  Keep that format and move the topic to money (higher RPM). Old scale Shorts stay public; nothing gets deleted.
- **Seeds:** how big is a trillion dollars, billionaire earns per second, national debt in cash, price of X then vs now,
  minimum wage vs CEO pay, how much gold exists, Pakistan / world economy in numbers.
- **Format:** 20-30 s vertical Short: one money number → shown at scale against something familiar (football field, tower,
  people, years of work) → surprising last comparison → question for comments. Clean flat-vector, Remotion.
- **Rules:** real numbers with source and year (in the description), "about" when estimated, no financial advice, no
  get-rich claims. Add the finance disclaimer line.
- **Thumbnail / title:** the number + the comparison ("$1 Trillion vs a Football Field").
- **Publish:** 10:00 PM PKT, one a day (the slot it already uses). Long 8-10 min money explainers later, once Shorts bring subscribers.

### @DesertCropsWorld: desert farming Shorts (hand-made)
- vidIQ is connected to this channel, so channel analytics and `vidiq_youtube_video_idea` work for it.
- **Seeds:** desert farming, how X is grown, harvest, date palm, watermelon in desert, greenhouse desert, drip irrigation.
- **Format:** 20-40 s vertical, real process, one true fact per shot, question at the end (`channels.json` style_rules).
- **Upload:** hand-made via `ready/` + Upload Ready Video, private.

### Cyber safety channel (after PR #8 is merged and the channel is made)
- **Seeds:** scam, AI voice scam, phishing, WhatsApp scam, password, online safety, fraud call.
- **Format:** 8-10 min defensive awareness only ("how to spot it, how to stay safe"). Never hacking how-tos.
- Plan in `docs/CYBER_CHANNEL_PLAN.md` (on that PR).

### Facebook page (DIY / nature Reels)
- Use the same research idea for Reels (outliers `contentType: short`); upload system waits for the user's "shuru karo".

---

## 3. Algorithm checklist (every upload must pass)
- The title promises what the first 30 s deliver; keyword near the start; ≤60 characters; no clickbait lies.
- Thumbnail readable on a phone: 2-3 words, one focus object, high contrast.
- Hook in the first 5-10 s, a pattern change every 3-6 s, an open loop before each chapter.
- Chapters from 0:00 (≥3, ≥10 s apart). Description: first 2 lines = hook + main keyword, then sources.
- End screen + "comment your answer" question → engagement + session time.
- Same daily time; consistency over volume. No re-uploads, no copied content, no misleading tags (old channels were removed for spam).

---

## Change log
- 2026-12-15: Roadmap created (vidIQ plan active, 2,000 credits/month).
- 2026-12-15: vidIQ plan covers 1 connected channel; research works for all. Free Channel Stats workflow added for every channel's own numbers.
- 2026-12-15: User asked Claude to check vidIQ and GitHub itself and do the upload (private).
- 2026-12-15: ScaleScope moved to "Money at Scale" Shorts (keeps its scale format and name; old videos stay).
- 2026-12-18: @explainerwithmr Shorts use the "Doubles Every Second" counter format (vidIQ: fastest-growing what-if Shorts on small channels).
