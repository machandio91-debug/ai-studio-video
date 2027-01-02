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
| 5 | **Pick the topic** | Must fit the channel niche, have demand, and be new for us (check `studio_agent/state/` + the queue so we don't repeat), and pass the **3-of-5 million-view test** (CLAUDE.md "Million-view strategy") | 0 |
| 6 | **Script + facts** | Our own script in the channel's format. Verify every number, hedge when unsure, list sources. Hook first: `docs/HOOKS.md`, `"hook"` in `info.json`. Then `docs/STORY.md`, `"story"` in `info.json` | 0 |
| 7 | **Packaging (algorithm)** | 3 title options → `vidiq_score_title` on the best 1-2 → pick. Thumbnail 2-3 words, NOT repeating the title. Description: hook line, chapters from 0:00, sources. 8-15 honest tags, ≤3 hashtags. Check with `python skills/youtube-video-packager/scripts/check_package.py package.json` (format in that skill's SKILL.md) | 5-10 |
| 8 | **Make the video** | **Remotion** (`remotion/`, see README) + Kokoro voice + the channel's style. Show stills first, then the full render | 0 |
| 9 | **Upload private (Claude does it)** | Claude itself pushes `ready/<name>/` (mp4 on its own branch) and starts **Upload Ready Video** (or the Studio Agent) with `gh api .../actions/workflows/<file>/dispatches`, then watches the run until it finishes and checks the log: right channel, privacy = private, video link. On failure: read the log, fix, run again. The user only reviews and publishes. AI-realistic clips → tell the user to turn on "altered or synthetic" | 0 |
| 10 | **Log it** | Add one line to `research/<channel>.md`: date, topic, keyword, outlier it was inspired by (link), title, result later | 0 |

**Claude does the checks itself:** vidIQ research and credits (steps 1-4, 7), GitHub (workflow runs, logs, upload result).
Don't ask the user to check these. **No topic question any more (owner, 21 Dec 2026):** each chat picks the topic from vidIQ itself and
makes + uploads the video (private, scheduled). The owner has said yes to the rest.
**Copy the viral formula fully:** take ideas only from outliers with millions of views in the niche and keep the whole formula
(idea, hook, structure, length, pacing, title shape, thumbnail style). Nothing is dropped. Only the script words and the visuals/voice
are our own, and the hard rules in CLAUDE.md still apply.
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

### @explainerwithmr: science / "What If" (daily Short + 1 long a week)
- **Seeds for outliers/keywords:** what if, space, planets, black hole, universe, human body, virus, evolution, biology, climate, history of science.
- **Channel keywords (already set on YouTube):** Science, universe, space, black hole, life, virus, climate, history, education, evolution, biology, humanism.
- **Long = 1 a week only (since 2026-12-18).** Daily longs got 0-74 views while Shorts got 100-1,300. The weekly long takes the
  topic of that week's best Short, never the same day and never the same topic as a Short that week.
- **Format:** "What If / Journey Down", 7-9 min, house style in `docs/EXPLAINERWITHMR_STYLE.md` (flat vector, dark space, glowing object, bubble-diver mascot).
- **Short (the main engine):** one 30-50 s vertical "what if" per day. Winners so far: "How High Can You Jump on Every World" 1.3K,
  "Why Do We Get Goosebumps" 1.2K, "Why Do We Yawn" 841, "1 Hour Near a Black Hole" 816, "Your Brain Paralyzes You Every Night" 773:
  body-curiosity "Why do we...?" and "every world / every layer" lists. Mix those in with the counter format from the same research (`contentType: short` in outliers). Queue `studio_agent/queue/explainerwithmr_shorts.txt`.
- **Short format = "Doubles Every Second" (chosen 2026-12-18 from vidIQ outliers):** one thing doubles (or halves) every
  second / day, and a big on-screen **counter** ticks with it (`×2`, `SEC 13`, the real size or speed). Every stage names a real,
  checkable milestone ("13 s: escape velocity"). Hook = the start value + the rule in the first 2 s; payoff = the impossible last
  step and what physics says really stops it. Inspired by the genre only: Shorts like "2× longer every second" (1.6M views,
  6.5K-sub channel) and "100x gravity for 10 years" (23K views in a day, 84 subs). Never reuse their subject, words or look.
  Our winners so far fit this (sink 11 km: 503 views, Earth shrank 1%/day: 95 views in 10 h). Topics with checked numbers
  are at the top of the Shorts queue.
- **Voice:** the owner's own cloned voice (since 21 Dec 2026), via `narrator.speak` (CLAUDE.md "Owner's voice").
  Style `hook` / `calm` / `suspense` picked from the step-4 winner's delivery (pace and energy only).
- **Thumbnail:** 2-3 huge white words + orange number pill + red arrow.
- **Publish:** 20:00 PKT (scheduled from `channels.json`).

### @ScaleScopeShort: "X vs Y: who wins?" scale battles (since 2026-12-18)
- **Why:** its only hits were battles with a twist: "Who's The Fastest Animal? The Answer Isn't The Cheetah" 1.2K and
  "Earth vs The Biggest Star Ever Found" 1.2K. Flat statement titles ("A Tree 75 Ft Taller Than...") got 1-5 views, and mixed
  topics left it with 0 subscribers. One series lets the algorithm learn the audience.
- **Format:** ~30 s vertical. Two things side by side → the obvious guess → the scale reveal shows the guess is wrong (twist)
  → one last even bigger comparison. Clean flat-vector, Remotion. **A new look for every video** (setting, background, camera; owner, 28 Dec 2026): one growing picture, not the old news-bar template.
- **Topics:** animals, space, buildings, nature, and money battles ("$1 trillion vs ...") as part of the same series, at most 1 money video a week.
- **Title:** a question or "X vs Y" with a hint of the twist, ≤50 characters ("Blue Whale vs Megalodon: Who's Bigger?").
  Never a flat statement. Queue `studio_agent/queue/scalescope.txt`.
- **Rules:** real numbers with source and year in the description, "about" when estimated. Money ones: no financial advice,
  add the finance disclaimer line.
- **Publish:** 10:00 PM PKT, 3 to 4 good videos a week, never two on one day. No good new idea = no video that day.

### @NeonPulse2D: health & fitness myth-vs-fact Shorts (since 2026-12-23)
- **Playbook:** `channel-plan/neonpulse2d/PLAYBOOK.md` (owner's proposal: black background, white neon line art, red = mistake,
  green = fix, 18-25 s, 3 beats hook / why / fix).
- **Voice:** own Kokoro voice `af_bella`. **Safety:** evidence-based sources, no medical promises, "not medical advice" line.
- **Topics:** `studio_agent/queue/neonpulse2d.txt` + vidIQ health/fitness outliers. **Publish:** 11 PM PKT, one a day; Sunday a 4 to 6 min long instead of the Short (playbook "Weekly long").
- Made by the "Neon Pulse 2D daily Short" scheduled task; log `research/neonpulse2d.md`.

### @DesertCropsWorld: desert farming Shorts (hand-made)
- **Since 2026-12-18: 1 Short every 2 days** (odd dates, `desert-daily.yml`), in the style of the dates-harvest Short (495 views,
  question title, real process). Views had fallen from 4,000 (18 Nov-1 Dec) to 15 (2-15 Dec); the owner checked Studio and
  found no restriction. Long videos off until 2027-03-01, then weekly (`desert_daily/long_jobs.json`): they got 0-4 views.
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

### Anti mass-produced rules (owner, 18 Dec 2026; checked by `studio_agent/content_rules.py`, enforced in `upload_ready.py`)
- **One voice per channel**, never shared: explainerwithmr `am_michael`, ScaleScope `bm_george`, DesertCropsWorld `af_heart` (channels.json `voice`).
- **No same topic twice in 14 days** on a channel, Short and long video included (e.g. no "Earth Shrank" Short + "Earth Shrank" long).
- **Max 2 uploads a day per channel.** Fewer, better videos beat daily template videos.
- **Titles:** no emoji, no hashtags (3 hashtags go in the description), no clickbait ("you won't believe", "everyone laughed", "world's rarest"...),
  max 70 characters. Don't start 3 of 5 titles the same way ("What If..." every day): mix questions, numbers, statements.
- **Tags:** no "shorts" tag on long videos.
- **Footage:** only what we make (code animation, our AI clips with disclosure ON, licensed stock). Never download other people's videos.
- Check a title first: `python studio_agent/content_rules.py "<title>" <channel> [--long] [--date YYYY-MM-DD]`.
- **Creator standard:** each video is made one at a time with care, like a real creator would: own topic, own script, a hand-written
  title and description for that video, stills checked before upload. If it is not good, it is not uploaded. (Full list in CLAUDE.md.)

---

## Change log
- 2026-12-15: Roadmap created (vidIQ plan active, 2,000 credits/month).
- 2026-12-15: vidIQ plan covers 1 connected channel; research works for all. Free Channel Stats workflow added for every channel's own numbers.
- 2026-12-15: User asked Claude to check vidIQ and GitHub itself and do the upload (private).
- 2026-12-15: ScaleScope moved to "Money at Scale" Shorts (keeps its scale format and name; old videos stay).
- 2026-12-18: @explainerwithmr Shorts use the "Doubles Every Second" counter format (vidIQ: fastest-growing what-if Shorts on small channels).
- 2026-12-18: vidIQ audit (research/AUDIT_2026-12-18.md), owner approved: DesertCropsWorld 1 Short every 2 days and no long videos until 2027-03-01 (Studio checked, no restriction); @explainerwithmr long video weekly instead of daily; ScaleScope becomes the "X vs Y: who wins?" series.
- 2026-12-18: Owner: anti mass-produced rules (section 3) + one voice per channel (Desert moves to `af_heart`). Old clickbait 11 s Desert Shorts and 2 duplicate explainer longs made private.
- 2026-12-19: Owner: channel review. `content_rules.py` now blocks a repeated title opening (3 of last 5), ScaleScope non-battle titles and clock emojis; old titles cleaned with `studio_agent/retitle.py` (`research/title_fixes.json`). Summary in CLAUDE.md "YouTube algorithm fixes".
- 2026-12-19: Rules automated: Desert Daily + Studio Agent use the full `content_rules.check`; Channel Stats runs `title_audit.py` daily (auto-removes emoji/#hashtags, lists the rest in `research/stats/title_audit.md`). New YouTube tokens with edit scope for all 3 channels.
- 2026-12-20: @explainerwithmr narration = the owner's own cloned voice (Chatterbox, MIT; recording kept private in Drive), owner's request.
- 2026-12-21: Owner: every chat works on its own (vidIQ idea → video → private scheduled upload, no topic OK needed) and follows the viral formula of million-view outliers fully.
- 2026-12-23: added @NeonPulse2D (health & fitness Shorts, owner's proposal), own voice af_bella, 11 PM PKT daily.
- 2026-12-28: Owner, after the risk check (`research/risk/2026-12-28.md`): every YouTube upload passes `studio_agent/variety.py` (story, ending, look, length, cover); ScaleScope drops the news-bar template and goes from daily to 3-4 a week; 7 look-alike ScaleScope videos made private; About texts say who makes the videos.
- 2026-12-29: Owner: every new video follows the million-view strategy (`research/BIG_CHANNEL_STRATEGY_2026-12-29.md`): 3-of-5 topic test at step 5, series from our own winners, mixed title shapes. Log `Strategy: x/5`.
- 2026-12-29: Owner asked for the useful parts of two GitHub YouTube skills: SHIP / FIX / KILL `"gate"` in `info.json` before every upload, retention check and monthly Reviewer View (`viral-research` parts C and D).
- 2026-12-31: Owner asked for the strongest possible hooks: `docs/HOOKS.md` for all outlets, `"hook"` in `info.json`, checked by `studio_agent/hook_score.py` in preflight (study: `research/hooks/2026-12-31.md`).
- 2027-01-01: Owner: keep viewers after the hook too: `docs/STORY.md` for all outlets, `"story"` in `info.json`, checked by `studio_agent/story_score.py` in preflight (study: `research/hooks/2027-01-01_story.md`).
- 2027-01-02: Owner ("Han"): @NeonPulse2D makes one 4 to 6 min long every Sunday and no Short that day, trial of 3 (playbook "Weekly long").
