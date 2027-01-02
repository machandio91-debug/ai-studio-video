# @explainerwithmr: Growth Strategy (vidIQ research, 14 Dec 2026)

Owner (14 Dec): "Build the whole channel strategy from vidIQ research. Use the setup that is going viral in our niche,
check the whole channel for mistakes, do everything the algorithm wants, and get the channel monetized."
**This file is the master plan.** The exact daily step-by-step recipe is `DAILY_SOP.md` (locked 15 Dec). The daily Short and Long tasks read it first, then `VIRAL_PLAYBOOK.md`.
Rule that never changes: copy the *mechanism* of viral videos (format, title shape, pacing, thumbnail layout), never
their titles, art, characters, scripts or channel look. Facts are verified, sources go in the description.

Data used: vidIQ public channel audit, 25 long + 25 Short breakouts ("what if" space/science, channels <200K subs, last
3 months), trending long + Short (last 30 days, by views/hour), rising keywords, our own 14 long + 18 Shorts.
The channel is **not connected to vidIQ**, so CTR, retention and traffic sources were not visible (see section 6).

---

## 0. DAILY RULE (owner, 14 Dec): every video follows a channel that is viral RIGHT NOW
Owner: "From now on every video should follow the viral channel that is growing right now and getting millions of views."
Before writing ANY Short or long video, do this first (about 10 vidIQ credits; balance ~2,000/month, enough for 2 videos a day):
1. `vidiq_trending_videos` (videoFormat short or long, titleQuery "what if space science" or the planned theme,
   sortBy `recentVphEngaged`, published in the last 14 days, language en) and/or `vidiq_outliers`
   (keyword in our niche, publishedWithin thisMonth, minViews 1,000,000 for Shorts / 300,000 for long).
2. Pick ONE reference video: **1M+ views** (long: 300K+ is OK if fewer exist), from a channel that is **growing now**
   (recent upload, high views/hour), inside space / physics / "what if". Never a kids' cartoon, AI-slop or re-upload channel.
3. Study it: thumbnail (`vidiq_get_images`), title shape, first 10 seconds and structure (`vidiq_video_transcript`,
   or `vidiq_watch_shortform_content` for a Short). Write down: hook line type, length, number of steps, where the twist is,
   the thumbnail layout (object, number, words, colours).
4. Make OUR video with the same **mechanism** on **our own topic or angle**: our script, our art, our diver, our voice,
   our music. Never copy its title word-for-word, script, characters, art style, thumbnail image or channel look.
   If its topic is a common science idea (e.g. gravity x100), our version must use a different angle, numbers and story.
5. In the plan entry write: "Reference: <channel> – <title> (<views>, <date>) – mechanism copied: …" so the
   weekly check can see which references work for us.
This step overrides the topic choice in section 5 when the reference points to a better topic.

## 0b. DAILY CHECK & BALANCE (owner, 14 Dec): done by the morning Short task, before making the Short
About 10 vidIQ credits a day.
1. `vidiq_channel_videos` @explainerwithmr, short + long: views, likes and comments of every video from the last 7 days.
2. Compare each video with (a) our own median and (b) its viral reference from step 0. Mark it 🟢 above median /
   🟡 normal / 🔴 weak. The reference is in its plan entry.
3. Niche pulse: from the step-0 trending search, note which themes are rising or fading (gravity, every planet,
   "for 5 seconds", collisions…).
4. Decide, and write it down: which formula/theme to do MORE of, which to STOP, and any thumbnail/title to change.
   A 🔴 long video older than 3 days → suggest a new thumbnail (BIG HERO) or title to the owner.
   A topic or format that is 🔴 twice → drop it from section 5.
   A 🟢 video → make its Short teaser, or a follow-up ("Part 2" / another planet) within 3 days.
5. Add one row to `channel-plan/DAILY_CHECK.md` (date | subs | best video | weakest video | niche trend | decision)
   and use that decision for today's Short and long.
6. Report to the owner in 3–4 short Roman Urdu lines at the top of the Short report: kal kya chala, kya nahi chala,
   aaj kya badla.
Sunday's weekly task looks at the 7 rows together and updates sections 3 and 5.

## 1. Where the channel stands (public numbers, 14 Dec)
| | Result |
|---|---|
| Subscribers | 18 |
| Shorts (last 18) | 25 – 1,279 views. Best: Jump on Every World 1.3K, Goosebumps 1.2K, Yawn 841, Black-hole hour 816, Sleep paralysis 773, Magnetic shield 645 |
| Long videos (last 14) | **0 – 54 views each.** Sun 54, COVID 39, Jupiter 19, Tunnel 12, the rest 0 – 4 |
| Comments | Almost none (2 on Europa, 4 on Magnetic shield, 4 on Yawn) |

**The one thing holding the channel back:** Shorts get seen, but almost nobody moves from a Short to a long video,
and the long videos get almost no browse/suggested traffic. With 18 subscribers YouTube has no audience to test a
long video on, so its thumbnail + title must win the click from strangers. Right now our long thumbnails all look the
same (one template, lots of text, a small hero on a dark background), so they don't stand out.

## 2. Mistakes found (and the fix)
| # | Mistake | Why it hurts | Fix (from now on) |
|---|---|---|---|
| 1 | **Mixed niche**: COVID, dengue lizard, bacteria, coffee, sleep paralysis, yawn next to space videos | YouTube can't tell who the channel is for, so it tests videos on the wrong people | Core = **space + physics "What If YOU…"**. Body topics only as a crossover ("your body on Mars / in 10x gravity"). No news-biology. |
| 2 | **Same thumbnail template every time** (SCIENCE ALERT badge + red bar + 2 text blocks, small dark hero) | Viewers scroll past a "repeat" look; ~40% of the image is text | New **BIG HERO** style (section 4): one giant object filling 60%+, one huge number, ≤3 words, no bar. Use YouTube **Test & Compare** (old style vs new). |
| 3 | **Long videos are short and slow to "pay off"** (5–9 min) | Trending what-ifs are 10–25 min (more watch time per click = more browse traffic) | Long target **10–12 min**, same playbook structure, more chapters (escalation ladder of 8–10 steps). |
| 4 | **No path from Short → long** | 1.3K Short viewers never see the long video | Every Short = teaser of a long (Related video link), every long gets an end screen + pinned comment + playlist; long uploaded first, Short 1–3 days later. |
| 5 | Early Shorts only **10–11 s** with emojis + #shorts in title | Too short to build watch time; looks low-effort | Shorts 35–55 s (already fixed). Max 1 emoji, no hashtags in title. |
| 6 | Emoji at the end of every long title | Trending long titles use none; emoji eats title space | **No emoji in long titles**. Shorts: max 1. |
| 7 | Almost zero comments | Comments are a strong signal for small channels | End every video with an A/B question, pin it, reply to every comment within 24 h. |
| 8 | Channel not connected to vidIQ | We can't see CTR / retention, so we are guessing | Owner: connect it once at app.vidiq.com (section 6). |

What already works (keep it): "What If / Every Planet / You Fell Into…" titles, cold opens, Kokoro voice, captions,
original music, sources in descriptions, unique visuals per video, private + scheduled uploads.

## 3. What is going viral in our niche right now (Dec 2026)
| Pattern | Evidence (other channels) | How we use it (original) |
|---|---|---|
| **Gravity multipliers** ("100x / 1000x gravity", "gravity doubled for 5 s") | 100x Gravity long: 3.6M views in 3 days; 1000x Gravity 412K; "Earth pulled twice as hard for 5 s" Short 15K in 1 day | Our own gravity series (section 5). Hottest topic right now. |
| **"…for 5 Seconds" / tiny time limit** | Black hole in your pocket for 5 s: 3.9M; portal on your street for 5 s: 1.4M; Sun vanished 5 s: 26K (18x) | Shorts formula #1 |
| **"…for 10 Years"** | Rising search: +235% this month, low competition (41) | Long titles: "What If You Lived in 10x Gravity for 10 Years?" |
| **Drop a giant thing on a city / collisions** | Everest dropped from space 489K; Venus crashed into Earth Short 161K | Scale + real city skyline as size reference (drawn by us) |
| **Every planet lists** | "What actually rains on each planet" Short 292K; Visiting every planet 2.2x | Short lists (fast, 18–30 s, loopable) |
| **You fell onto / into ___** | "What if you fell onto Mars" Short 129K | Already ours: keep |
| **Strange skies** | Strangest night skies across the universe 212K | "What your sky would look like from ___" (fits our Moon ring video) |
| Sleep-length science (2–4 h, calm) | Science Before Sleep: 22–34K per video, 12% engagement | Later: 1–2 h "science to fall asleep to" compilations of **our own** long videos with calm music + a new intro (watch hours for monetization). |

Thumbnails of the winners: one huge hero object or character with an emotion, one giant number ("100x",
"1000X GRAVITY", "2,800 TSAR BOMBAS"), a real-world size reference (a city, a person), bright saturated colours,
almost no other text. None use a news-style badge or a bottom bar.

## 4. Packaging rules (title + thumbnail)
**Titles**
- Long: `What If You [did X] in [N]x [thing] for [time]?` / `What If [giant thing] Dropped on [city]?` /
  `What If [planet/Earth] ___ and Couldn't Stop?` / `You Fell Into ___. Every [unit]`. Under 60 chars, no emoji.
- Shorts: `What If ___ for 5 Seconds?` / `What ___ on Every Planet?` / `You Fell Onto ___`. Under 45 chars, max 1 emoji.
- A number in the title or thumbnail whenever possible (100x, 5 seconds, 10 years, 18,000 km).

**Thumbnails: BIG HERO style** (`heroFrame()` in `channel-plan/tools/alert_style.js`)
- Hero art is drawn **for the thumbnail**, bright and large (60%+ of frame), not a dark video frame.
- One giant number/word (`big`) + max 2 small words (`small`). Nothing in the bottom-right (time badge).
- Our diver mascot big enough to show an emotion (fear / shock), or a size reference (city skyline, person).
- Make **2 versions** per long video: A = BIG HERO, B = old SCIENCE ALERT. Owner uploads B in Studio → Test & Compare.
- Shorts cover = the hook frame with `heroFrame` (vertical).

## 4b. Music vs voice mix (owner, 14 Dec)
vidIQ does not measure audio, so the mix follows the standard used by big explainer channels, and vidIQ retention
(once the channel is connected) tells us if viewers leave where music is loud.
Measured 14 Dec: our old mix had the music only **~8 dB (long) / ~12 dB (Short)** under the voice, too loud, and in
pauses almost as loud as the voice. New house standard, already set in every `pipelines/*/mix.sh` / `build.sh`:
| | Music under speech | Music in pauses | ffmpeg |
|---|---|---|---|
| Long | 18–22 dB below voice | 6–10 dB below voice | `volume=0.2`, `sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350` |
| Short | 14–18 dB below voice | 6–10 dB below voice | `volume=0.3`, same sidechain |
Final: -14 LUFS, true peak -1.5 dB. **QA every video:** render the ducked music alone and run
`python3 channel-plan/tools/check_mix.py narration.wav ducked_music.wav [--short]`; if it says FIX, change the volume
it suggests (every track is different). Music still rises at chapter breaks, the cold open and the climax via the
`levels` in `explainer_music.render`.

## 5. Topic plan (next 2 weeks, facts must be checked before each video)
**Long (10–12 min)**
1. What If You Lived in 10x Gravity for 10 Years?  ← gravity trend + rising "for 10 years"
2. What If Mount Everest Was Dropped on a City? (scale ladder: a car → a house → Everest → the Moon) ✅ (Long #14, 19 Dec: "What If You Dropped 8 Things From Space Onto a City?")
3. What If Earth's Gravity Doubled Every Day and Couldn't Stop? ✅ (Long #13, 18 Dec: "What If Gravity Doubled Every Day for 20 Days?")
4. What Your Sky Would Look Like From Every Planet ✅ (Long #17, 22 Dec: "The Sky You'd See From 9 Other Worlds")
5. What If You Fell Into Jupiter's Great Red Spot? Every 100 km
6. What If Earth Lost Its Atmosphere One Layer at a Time? ✅ (Long #18, 16 Jan: "We Remove Earth's Air in 8 Steps")
7. What If Earth Suddenly Turned Flat? ✅ (Long #15, 20 Dec – flat-Earth trend, vidIQ reference 849K)
8. What If All 8 Planets Merged Into One? ✅ (Long #16, 21 Dec – planet-merge trend, vidIQ reference OrbitRot 86K in 1 day)
9. What If You Grew Up in 10x Gravity? (Miko 100x gravity 4.5M in 7 days – after 23 Dec, gravity repeat rule)

**Shorts (35–55 s, each a teaser of a long where possible)**
- What If Gravity Doubled for 5 Seconds? ✅ (Short #17, 19 Dec)
- What If You Fell Into Uranus? ✅ (Short #18, 20 Dec – planet-fall trend)
- 5 Steps to the Edge of a Flat Earth ✅ (Short #19, 21 Dec – teaser of Long #15)
- What If Gravity Switched Off in Your Room for 5 Seconds?
- What Actually Falls From the Sky on Every Planet?
- What If You Fell Onto Venus?
- Venus: Where a Day Is Longer Than a Year
- Uranus: The 21-Year Summer
- Neptune's 2,000 km/h Winds
- You Fell 12,742 km Through Earth ✅ (Short #20, 22 Dec – hole-through-Earth trend, H3 countdown hook)
- Born on the Moon: Your First 18 Years ✅ (Short #21, 21 Dec – "born on ___" trend, H1 end-first hook)
- You Fall Off a Cliff for 12 Minutes ✅ (Short #22, 22 Dec 3 PM – Verona Rupes time ladder, H2 hook, first cloned-voice Short)

## 6. Algorithm checklist (every upload)
1. Hook in the first 1.5 s (Short) / cold open in 30 s (long). No intro, no logo, no "hi guys".
2. Something changes on screen every 2–3 s (Short) / 20–30 s (long).
3. Title + thumbnail tell ONE idea with a number; thumbnail words never repeat the title.
4. Description: 2 keyword lines, chapters (long), sources, max 3 hashtags.
5. Tags only about this video (no other channel names).
6. Long: end screen (subscribe + best video), playlist, pinned A/B comment, .srt subtitles.
7. Short: Related video = matching long video; pinned A/B comment.
8. Reply to comments in the first 24 h; one text Community poll per long video.
9. Publish times stay fixed: Short 3 PM PKT (owner changed it from 8 PM on 20 Dec), Long 10 PM PKT.

**Owner, once (5 min):** connect the channel at app.vidiq.com (same Google account), so the weekly check can read CTR,
retention and traffic sources. **Every Sunday:** the weekly stats task compares this plan with real numbers.

## 7. Monetization path
YouTube Partner Program (check the exact numbers in Studio → Earn, they can change):
- **Full (ads):** 1,000 subscribers + 4,000 public watch hours in 12 months, **or** 1,000 subscribers + 10M Shorts views in 90 days. **From 1 Feb 2027 new applicants need 8,000 hours or 20M Shorts views: see `docs/YPP_RULES.md`.**
- **Early tier (memberships, Super Thanks):** 500 subscribers + 3 uploads in 90 days + 3,000 watch hours (12 months) or 3M Shorts views (90 days). Not open in Pakistan (list of 2 Jan 2027).
Our route: Shorts bring subscribers (1 viral Short can bring hundreds); long 10–12 min videos + playlists + later
"sleep" compilations of our own videos bring watch hours. Milestones to track weekly: 100 subs → 500 subs → 1,000 subs; watch hours.
Never: buy views/subs, sub4sub, re-uploading others' videos, mass-posting the same video, misleading thumbnails.
