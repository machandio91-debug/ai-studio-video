# Neon Pulse 2D (@NeonPulse2D): playbook

New channel, added 23 Dec 2026 from the owner's proposal ("Minimalist 2D Health & Fitness Shorts").
Rules in `CLAUDE.md` always win. Made one Short at a time by the **"Neon Pulse 2D daily Short"** scheduled task.

## Niche and promise
Health and fitness **myth vs fact** for beginners (US / global, English). One confusing habit → the simple science → one
habit the viewer can do today. Pillars: fat-loss myths (deficit, walking, protein, spot reduction), desk posture / back and
neck, sleep, hydration and energy, beginner workout form mistakes.

## Topic test (owner, 29 Dec 2026: "yahi strategy per bane")
Every new Short passes 3 of 5 (CLAUDE.md "Million-view strategy"): YOU (the viewer's own habit or body) · extreme (a surprising limit or number) ·
one picture explains it · real sources · a 1M+ Short in our niche. Under 3 = another topic. Put `"strategy"` in `info.json`.
A Short at 3x+ our usual views can become a series, never two in a row. The health safety rules below always win.

## Look (our own, every video)
- 1080x1920, 30 fps, 18-25 s. Pure black `#000000`, glowing white line art `#FFFFFF` (stick figure, simple anatomy lines,
  energy bars, clocks, plates).
- Neon **red `#FF2A3C` = the mistake / myth**, neon **green `#00FF88` = the fix**. Nothing else coloured.
- Built in Remotion (`remotion/src/videos/neon/`), drawn with SVG paths + glow (drop-shadow / blur layers, no SVG filters
  that slow the render). Draw-on line animation, slow push-in, one neon pulse per beat. No AI images, no stock, no faces.
- Captions: bold white, red/green key word, kept out of the bottom 20% and top 10% (Shorts UI).
- Vary each video: different props, camera move and layout per topic so the channel never looks templated.

## Script shape (45-60 words)
| Time | Beat | Colour |
|---|---|---|
| 0-3 s | Hook (`docs/HOOKS.md`: a plain question or something to do, one big body part moving; no riddle): the mistake or myth, first word at frame 0 ("100 crunches won't burn belly fat.") | red |
| 3-14 s | Why: 1-2 simple facts with a number from a trusted source. Second 4 to 7 already shows the next thing, never the question again (`docs/STORY.md`) | white |
| 14-22 s | Fix: one habit, concrete and safe ("Walk 20-30 minutes after dinner.") | green |
| last 1 s | Loop line back into the hook, or a comment question | white |
| last ~3 s | Subscribe button, one short spoken line if it fits (`docs/CTA.md`) | red button |

## Voice
Its own narrator: Kokoro `af_bella` (channels.json `voice`; get it with `narrator.speak('neonpulse2d', lines)`).
No other channel uses this voice. Delivery: clear, warm, a little fast (speed ~1.0).
(The owner's clone is for @explainerwithmr and the FB Pages only; switch only if the owner asks.)

## Health safety (YouTube medical-misinformation policy, YMYL)
- Every claim from WHO, CDC, NIH / NHS, Mayo Clinic, Harvard Health, ACSM or a peer-reviewed study; source + year in the description.
- Hedge ("for most healthy adults", "about"). No diagnosis, no cures, no supplements / pills, no diets for illness,
  no fast-weight-loss numbers, no before/after bodies, no body shaming. Pain / medical condition → "see a doctor".
- Description ends with: "General information, not medical advice. Talk to a doctor before big changes."
- `content_rules.py` blocks cure / detox / "lose X kg in Y days" style titles for this channel.

## Titles and packaging
Plain words, ≤50 characters, no emoji / `#` / clickbait. Mix shapes: "Why ...", a number, "X vs Y", a question, "Stop ...".
Run `python studio_agent/content_rules.py "<title>" neonpulse2d` (must say OK). Cover = the hook frame with 2-3 big words.
Tags: base_tags + 3 topic tags. First comment (owner, 26 Dec 2026: "Coment ka setup bhi kar do"): one short A/B question written for that video, added to
`ready/neonpulse2d_comments/info.json` and posted by `upload-ready.yml` (folder `neonpulse2d_comments`) once the video is public, never twice.
Never ask viewers for symptoms, weight or medical details. The API cannot pin: give the owner the link to pin it in the app.

## Cadence and upload
**Monday to Saturday 1 Short a day; Sunday 1 LONG and no Short** (see "Weekly long"). Publish **11 PM PKT** (`T18:00:00Z`, 1 PM US Eastern), private + scheduled via `ready/neonpulse2d_<topic>/`
and `upload-ready.yml`. `"ai_disclosure": true` on EVERY video (owner, 2 Jan 2027: "yes kar do": "altered or synthetic" = Yes on all old and new videos;
preflight checks it). Log every video in `research/neonpulse2d.md`.

**After every upload (owner, 27 Dec 2026):** `bash pipelines/neon_short/keep_video.sh neonpulse2d_<topic>` puts the same video.mp4 on the
branch `neon-videos`, so the Facebook chat can post it on the Page "Neon Pulse 2D". Keep that branch; never merge it into main.

## Weekly long (owner, 2 Jan 2027: "Han")
Every **Sunday 11 PM PKT** (`T18:00:00Z`), made by the Sunday run of the daily task. No Short that day.
- 4 to 6 min, 16:9, same black + neon look and voice, one question told hour by hour / day by day. Topic with no Short in the last 14 days. Health safety rules as above.
- Organs are never cartoon characters (that is other channels' style). Not the same device twice: the first long used a red-sand hourglass and an hour counter, the next one needs its own.
- Build: `pipelines/neon_short/<topic>/script.py` with `GAP, TAIL, SPEED, HOLD` (HOLD = 6 quiet seconds for YouTube's end screen), then `tts.py`; `remotion/src/videos/neon/NeonWide.tsx`
  (16:9 frame, captions, `V` = a new picture per sentence) and `Sleep24.tsx` as the example. Keep drawings inside x 60 to 1640, y 150 to 870 when the side picture is on.
- Look at two stills of EVERY sentence before the render. `info.json`: `"format": "long"`, gate also needs `payoff`, chapters in the description, `"skip_base_tags": true`, folder name ends in `_long`.
- Give the owner the Studio link to add the clickable end screen (Subscribe + a video) in the Editor.
- Topics: (1) 24 hours without sleep, 3 Jan; (2) food through the body, hour by hour, 10 Jan; (3) what 30 days of daily walking changes, 17 Jan.
- **Decision after 3 longs** (our own line, not a YouTube rule): at least one with 500+ views and about 40% watched on average = every third day; else go back to Shorts only.

## Reference winners (vidIQ, 23 Dec 2026, Shorts 1M+, channels < 500K): mechanism only, never their words or look
- "10,000 steps was never science. It was an ad." (Quiet Wolf, 2.2M): myth-bust hook that names a famous number.
- "Can You Starve to Death While Still Fat?" (27.6K subs, 1.2M): a surprising question about the body.
- "5 foods that weirdly burn more fat (not what you think)" (1.8M): counter-intuitive list, "not what you think" twist.
- "What 30 Days of Cat-Cow Looks Like" (8.4K subs, 2.1M): time-jump result of one simple habit.

## Growth check
After 7 Shorts, read `research/stats/neonpulse2d.md`: keep the hook type with the best views/hour, drop the worst pillar.

**Studio numbers, 28 Dec 2026 (owner's screenshots):** channel "stayed to watch" 47.6% (28 days, data to 26 Dec); "You Breathe Out Most of the Fat You Lose" only 22%
after 13 h (123 views, 39 engaged). 96% of views come from the Shorts feed, 80% from the US, 55% of viewers are 13-17. So, until 7 Shorts are compared:
- The first line says ONE simple thing about the viewer's own body (a number or something they are doing now), about 2 s, no "isn't / won't" riddle to work out; one big moving picture at frame 0.
- Many viewers are teenagers: prefer posture, phone, sleep, sitting, heart and muscles. Keep fat and weight-loss topics rare and neutral.
- Ask the owner for "Stayed to watch" of each Short (Studio > Content > the Short > Engagement) and log it in `research/neonpulse2d.md`.
- "How Heavy Is Your Head" (989 views): stayed to watch **52.7%**, average 0:12 (63.3%) after 37 h. Retention falls first at ~4 s (plain fact line, "about ten to twelve pounds")
  and hardest at ~11-14 s, right after the payoff "Sixty pounds" ("That's load, not proven damage. But the fix is easy."). About 25% reach the end.
  So: no plain fact line at 3-5 s (escalate at once), keep the biggest reveal for ~10-12 s, go from it straight into the fix with no bridge line, and try 15-18 s in total.
  A needed caution goes inside the reveal line ("a computer model says...") or in the description, never dropped.

**Not one template (owner, 28 Dec 2026, `research/risk/2026-12-28.md`):** this goes above the fixed 3-beat order. Run `python studio_agent/variety.py neonpulse2d`
before the script and fill `"variety"` in info.json truthfully. The five Shorts of 24-28 Dec were all "myth fix", so start with a "viewer test", "fix first",
"one question" or "before after". Never a doctor-like character or voice claim. Black + neon line art, voice, sources and safety rules stay.

**Look-alike check of our own videos (owner, 28 Dec 2026: if they look alike, make the others private once the new one is out):** first check 30 Dec morning, after the first
Short with a new story order is public; then whenever two look alike. Run `risk_check.py neonpulse2d` (viral-research skill) and look at covers and scripts side by side.
Only a real look-alike goes private (never deleted) with `studio_agent/channel_care.py`, dry run first; keep the one with more views and tell the owner which and why.
Checked 28 Dec: five different topics and drawings, nothing made private. Closest pair: 10,000 Steps and 100 Crunches (same crossed-out red number on the cover).
New covers: no more red word on top + white word + figure below every time; move the text, crop closer, change the camera.

**"Second Heart", 29 Dec 2026:** stayed to watch 26.8% after 11 h (38 engaged views, small sample). Its hook "If you're sitting, your second heart is barely working" took 3 s,
opened with a condition and used a term nobody knows yet. Compare: head 52.7% ("Your neck could be holding sixty pounds"), fat 22%. Working rule: no "If...", no unexplained
nickname in the first line; a body part everyone knows + a number, or an order the viewer can do at once ("Count your blinks..." on 29 Dec is the first test of that).

**Retention report (from 29 Dec 2026, every evening): read `retention/neonpulse2d.md` in the private repo `studio-private-reports` (`add_repo`) before each script.** First hint (2 videos): Crunches kept 92% on average, Head 63%; both lose most
where a plain number or caution is read out ("13 studies", "10 to 12 pounds"). So: a second surprise on screen at 4-8 s; say study size and safety short, over a moving picture. Under 100 views do not judge.
Endings (hint from one @explainerwithmr Short, 29 Dec 2026): the best point comes last; closing question + Subscribe line together 2-3 s, picture still moving; any caution is said before the last big point.

**Fact check at the source (30 Dec 2026):** Europe PMC (`www.ebi.ac.uk`) and PubMed (`eutils.ncbi.nlm.nih.gov`) are open in this environment. Read the study's own abstract
before a number goes into the script (studio-tools, Paper Lookup), and say how many people were studied. The 30 Dec height Short was checked this way: every number matches.

## Search words (31 Dec 2026)
Start the description with the question people type (first 150 characters). Use 8 to 12 tags that fit this one video: no "fitness myths" or "workout tips" on a body-fact video.
vidIQ monthly searches: "body facts" 358K, "human body facts" 265K, "weird body facts" 22K. YouTube quota is shared by all channels (reset 1 PM PKT): on a quota error, wait for the reset.
