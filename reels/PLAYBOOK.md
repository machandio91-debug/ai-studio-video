# Facebook Reels playbook: one winning reference channel per Page (owner, 21 Dec 2026)

Owner's ask: for every Page, find a channel in the same niche with **millions of views that is monetized and earning**
(vidIQ), and run the daily Reels on **that channel's whole winning formula**: idea type, hook, story structure,
length, pacing, on-screen text style. What stays OURS (law + platform policy): our own script words, our own
flat-vector Remotion animation, the owner's cloned voice (American accent), facts checked + sources. Never their
clips, characters, logos, titles or script lines. This replaces the older "vidIQ only for hooks" rule.

Numbers: vidIQ, 21 Dec 2026 (earnings = vidIQ estimate, not the channel's real revenue). Re-check monthly
(next: 21 Jan 2027) with `vidiq_channel_search` (handle) + `vidiq_channel_videos` popular=true (~10 credits per Page).

## Page 1: Science Wonders  ←  Beyond the Observable Universe (@beyondobservableuniverse)
- 2.13M subs, 1.94B views, ~75M Shorts views in 30 days, est. ~$9.3k/month, faceless space animation, 3 Shorts/week.
- Top Shorts (60M+ each): "How does Earth's magnetic field form?", "Saturn's rings story", "Earth vs Jupiter vs upside-down planet",
  "Who has the strongest magnetic field in the universe?", "Who is the biggest of them all?", "Earth's water vs Sun".
- **Formula:** 18-25 s. ONE visual question answered by animation. Three idea types, rotate them:
  1. **Size/strength ladder** "A vs B vs C": objects appear one by one, each bigger/stronger, number label on each, last one shocks.
  2. **"How does X form / work?"** one process shown step by step (core spins → field → shields Earth).
  3. **Personified drama**: a planet/moon "sacrifices" or "protects" (Jupiter guards Earth, the Moon slows down for us).
- Hook = the question as big on-screen text in the first second + motion already moving. No intro, no logo.
- End on the most extreme item / the twist; loop-friendly last frame.
- Voice style: `hook`.

## Page 2: Nature & Wildlife World  ←  AES tior (@aestior)
- 525K subs, 595M views, ~169M Shorts views in 30 days, est. ~$8.9k/month, faceless, ~20-27 s Shorts.
- Top Shorts: "Animals With Top Characteristics" (13.7M), "... pt2" (5M). Same niche, also big: "What Does the Giraffe Have?"
  (Doctor Waffle, 186K subs, 6.5M).
- **Formula:** 20-27 s **ranked superlative list**: 4-6 animals, ~4 s each, each with ONE record and its number
  ("fastest: peregrine falcon, 320+ km/h"), big label + rank number, rising order, the strangest one last.
  Series feel: "part 2", "part 3" in the Reel text when a list does well.
- Hook = the category in the first second ("Animals with the strongest ...").
- Voice style: `hook`. Every number checked (sources in the description).

## Page 3 is STOPPED (owner, 27 Dec 2026: "Desert wala page ab band kar do")
No new Reel, post or story for Desert Crops World. 28 public Reels had 71 views in all; on 25 and 26 Dec its Reels got 0 while Pages 1 and 2 got about 250 each.
The Page is not deleted, and its last scheduled Reel and post (27 Dec) stay. Start again only when the owner asks.
2 Jan 2027: the owner asked for ONE Reel (`fb_circles`, real satellite picture). That does not restart the daily plan: nothing more here until the owner asks.
The YouTube channel Desert Crops World is shut down too (its chat, 27 Dec; workflow "Desert Daily Short" is disabled): no checks, and send its chat no messages.

## Page 4: Neon Pulse 2D: CONNECTED (27 Dec 2026, `action=check` OK)
Daily at 7 PM PKT, like the other Pages: 1 Reel + 1 photo post (10 PM) + 1 story. First one: `ready/fb_neon_textneck` (the only one with its own Follow ending).
- **Content:** our own @NeonPulse2D Short from YouTube, one day after it went public there (11 PM PKT the evening before), newest not yet in `reels/LOG.md`.
  **From 3 Jan 2027 (told by the Neon chat): no Neon Short on Sundays, one 16:9 long instead. Never put the long on Page 4.** So on Mondays there may be no new Short: use an older public one not yet in `reels/LOG.md` (not on the skip list); none left = no Neon Reel that day, and say so in the report, it is not an error.
  Its chat makes the Short; never change its videos, files, branch or tasks. Take the files from `origin/main`, else from its branch (`ccr-53685db4-hllimb`), read-only.
  No new Short to use = no Reel for Page 4 that day; say so. The older one not yet used (crunches) may fill such a day.
- **Page 4, skip:** `neonpulse2d_steps7000` (10,000 steps): made private on YouTube 30 Dec 2026 because it looks like the crunches Short. Next one: "Taller in the Morning, Shorter by Night" (4gRAPN7Zu30).
- **Video = the YouTube Short exactly as it is** (owner, 27 Dec 2026: "jaise hai youtube wala short banta hai us ko he upload kar diya karo, clip alag na karwao, follow ki jagah subscribe bhi chale ga").
  No new voice, no Follow version, no edit; a Subscribe button / line in it is fine. Copy the finished file from branch `neon-videos`,
  `ready/neonpulse2d_<topic>/video.mp4` (its chat pushes it there), to `ready/fb_neon_<topic>/video.mp4`.
  File not there: render the same composition unchanged from its chat's files (`tts.py <topic>`, then the `Neon...` composition). LOOK at a few frames before upload.
- **Text:** the Short's description and sources with `ready/fb_neon_<topic>/`, "Original animation by Neon Pulse 2D, computer-generated narration.",
  "General information, not medical advice. Talk to a doctor before big changes.", max 3 hashtags, `"facebook_page": "4"`, `"ai_disclosure": true`. Health rules: `channel-plan/neonpulse2d/PLAYBOOK.md`.
- **Post + story:** black + neon, building blocks in `remotion/src/videos/fb/NeonSocial.tsx`; vary the layout; never ask for symptoms, weight or medical details.

## Page 3 (old notes): Desert Crops World  ←  "ancient desert-farming genius" Shorts cluster
- No big monetized channel does animated desert farming. The big monetized farming channels (Pro Horizon Farming 1.36M subs,
  est. ~$8.4k/month; 100M Growing 948K) use real filmed footage, which we do not copy.
- The format that is breaking out with millions of views right now (Shorts, Nov-Dec 2026, vidIQ outliers):
  "Why these 1,300-year-old rice terraces never run dry" (Lazy Motion, 6M), "How Persia made ice in the desert" (2.1M),
  "How the Aztecs fed millions..." (2M), "The pots that were meant to leak" (1.8M), "Thar desert 650 km canal" (2.2M),
  "I farm in a drought zone on purpose" (3.5M).
- **Formula:** 45-75 s animated explainer of ONE clever old (or modern) trick that grows food / moves water in a dry land.
  Hook = the paradox in one line ("a canal 650 km through the desert that never dries"). Then: the problem →
  the trick step by step (cut-away / cross-section views) → the number that proves it works → today's twist.
- Topic bank: yakhchal ice houses, ollas (clay pots), zai pits, half-moon basins, falaj, Nabataean runoff farms,
  Indira Gandhi canal, chinampas (water farming), fog nets, date-palm groves, center pivots in Saudi sand.
  Already done: date palm, drip irrigation, qanat (see LOG.md).
- Voice style: `calm` (teaching) with a `hook` first line.

## Every Reel, every Page
- **Follow line + button (owner, 27 Dec 2026):** last SCENES entry `('cta', 'Follow', "Follow for ...")`, new words each time, `"cta"` in info.json (`docs/CTA.md`).
  It may add up to 3 s to the length ranges above.
- Check `reels/LOG.md` so the topic is new for that Page; log the row with "ref: <channel> formula <type>".
- **Look (owner, 25 Dec 2026):** see "Real film look" below for Pages 2 and 3. Page 1 (space) stays animated and can use a style from the
  `film-styles` skill (Lemo-Opuscar, 99 looks); not one used on that Page in the last 7 days; log `look: lemo <slug>`.
- Facts checked, sources in the description; "Narration: the creator's own voice, AI-cloned." + `ai_disclosure: true`.
- Stills checked before upload. Scheduled 7 PM PKT. Never delete anything on Facebook.
  Only exception so far: 9 November Reels (8 Desert, 1 Nature) on the owner's yes of 28 Dec 2026, list `research/risk/fb_delete_2026-12-28.json`
  (untrue pictures or second copies; `action=delete`). Low views alone are no reason to delete. A new list needs a new yes from the owner.

## Real film look for Pages 2 and 3 (owner, 25 Dec 2026)
Checked with `studio_agent/facebook_look.py` (Facebook workflow, action `look`; views as shown by Facebook on 25 Dec 2026):

| Page | Before (Nov 2026) | Our animated Reels (19-24 Dec) |
|---|---|---|
| 2 Nature | 5 realistic rainforest bird Reels, 10-71 s: 307, 296, 211, 127, 31 views | 6 flat-vector lists: 0 views each |
| 3 Desert | 20 realistic Reels (farmers, crops, dunes), mostly 10 s: 0-20 views | 6 flat-vector explainers: 0-2 views |

Small numbers, and the November Reels had a month longer to collect views, so this is a hint, not proof. Compare again after 7 days.
- **Page 2:** real animal footage, ONE animal per Reel, 10-20 s, hook on its sound or one odd behaviour ("Wait for the sound...",
  "Creepy or cool?"). The ranked list stays as a second format, with a real clip per animal. The clip must show the species we name:
  check the stock title / tags and the picture; if unsure, do not name it.
- **Page 3:** real desert, water and crop footage; keep the "one clever trick" story, with a drawn cut-away only where a camera cannot see
  (underground channel, clay pot in soil). Real farms and people from stock are shown as general scenes, never as "this farmer".
- **Take the look from the old Reels, not the claims.** Some showed things that are not real (mangosteens and dragon fruit in Sahara sand, a glowing blue
  fruit, a bird with a peacock's tail). Never repeat those; facts checked as always.
- **Footage:** Pixabay (free for commercial use) through the Orshot connector: `orshot_search_stock_media` type video, then
  `orshot_use_stock_media` gives an mp4 on storage.orshot.com. Licensed stock is allowed on Pages 2 and 3 only by this owner request;
  never other creators' clips. At least 4 different clips per Reel (more is better), our own script, voice, labels and edit. List the clip links in script.py.
- **Pixabay also holds AI-made clips.** Look at every thumbnail: too-perfect light, odd feet or feathers, a "studio" look = skip it. Never show one as real.
- Match what is said to what is shown (male / female, species, place). Prepare clips with ffmpeg to 1080x1920, 30 fps in
  `remotion/public/<folder>/clips/` (git-ignored: the licence does not allow sharing the files). Example: `Hornbill.tsx`.
- **AI clips** (vidIQ credits) only for a shot stock does not have, and only after the owner OKs the cost.
- Log `look: real footage`.

## Seconds 4 to 8 (from our YouTube retention curves, 29 Dec 2026)
16 of our 17 YouTube Shorts with 100+ views have a big drop that starts between second 4 and 6, right after the hook, when the story restarts with a slow or
well-known first step (`research/retention/*.md`). Facebook gives us no curve, so for Reels this is a careful guess: put a second surprise on screen at 4-8 s,
and shorten the step people already know.
Second 0 matters even more: on most of our YouTube Shorts about half of the views or more end right at the start ("Stayed (about)" in the same reports). The most surprising picture
is on screen and moving from the first frame, never an empty background or a title alone; the first words are short and about YOU when the topic allows it.
The end: "How High Can You Jump on Every World?" lost 25 points at 36-38 s: the best fact was over at 32 s and the closing question was running. Keep the best thing for the
last seconds and keep the question + Follow short, over the running picture.

## New in info.json since 29 Dec 2026 (Pages 1 and 2; preflight checks both, Page 4 is exempt)
- `"strategy": {"passes": [3+ of "you","extreme","picture","science","demand"], "proof": "<link of the 1M+ video>"}`: decide at the topic step; `proof` only with "demand". Log `Strategy: x/5` in `reels/LOG.md`.
- `"gate": {"click","cover","opening","promise","only us"}`, each `"PASS: <what you saw>"` or `"FAIL: <exact change>"`, after watching the finished mp4. All PASS = SHIP, else repair or drop the Reel.
  On Facebook "click" = the big question in second 1 and the first description line, "cover" = the first frame.

## Daily photo post + story for every Page (owner, 26 Dec 2026: "in teeno pages per post aur story bhi laga do", daily: "Han")
Part of the "Daily Facebook Reels" task: do it for each Page AFTER its Reel says "uploaded and SCHEDULED", before the health check. 1 post + 1 story per Page per day, never more.
0. `reels/SOCIAL_LOG.md` already has today's row for the Page = done, skip it (a story goes LIVE at once, so a second run would post it twice).
   If that Page has no Reel today, make no story for it (it promises a Reel); a post is fine.
1. **Post** `ready/fb_<topic>/post.jpg` (1080x1350): one fact on the Reel's topic, but a different angle or picture than the Reel, not a copy of its title.
   `info.json` gets `"post": {"text": "...", "publish_at": "<today>T17:00:00Z"}` (10 PM PKT; if that is under 10 minutes away or past, tomorrow).
   Text by hand: 2-3 lines, one real question to the reader, sources, footage credit if a stock frame is used, max 3 hashtags. No "like and share" begging.
2. **Story** `ready/fb_<topic>/story.jpg` (1080x1920): the Reel's question in big text + "New Reel today on our Page". Keep text between y 250 and y 1580.
3. Design: `remotion/src/videos/fb/SocialStills.tsx` has the building blocks (Photo, Block, Tag, StoryEnd) and the 26 Dec examples. Vary the layout and picture from day to day
   (photo + fact, ladder / chart, close-up, "A or B?"). Pages 2 and 3: a frame from today's real clips (save the jpg inside the git-ignored `clips/` folder). Text never on an animal's face.
4. Facts checked like the Reel; never say something about "this" stock animal, farm or person that we do not know. LOOK at both pictures before upload.
5. Commit + push, then the Facebook workflow on `fb-reels-videos` with `action=post` and `action=story`, `folder=fb_<topic>`: dry_run true, read the log, then false.
   Confirm "photo post SCHEDULED" and "story LIVE". A run that fails: read the log first, never re-run a story blindly.
6. Row in `reels/SOCIAL_LOG.md`, push. In the report: one line on posts and stories, and send the pictures.

## What won last month (updated on the 1st by the monthly review; full report in `research/monthly/`)
Use it when choosing the topic and idea type, next to the rotation and the rules above. It is a hint, not a new formula: never repeat a topic, never make several look-alikes.
- **Page 1:** "How does X form?" (northern lights, 427 views, the only Reel above the usual 205-281) and ladders (fastest winds, 281), in turn.
- **Page 2:** ranked list (sleeps least 282, longest journeys 265): one a week; the rest one animal with one odd behaviour (meerkat school 277).
- **Page 4:** nothing yet (5 Reels, 22 views, new Page). Judge on 1 Feb.
- **Both Pages:** viewers of our Shorts leave at second 4 to 9, when the explanation starts. Show the next example at once, explain later.
- **Worth saving, once a week per Page, list topics only:** the last card shows the whole list on one screen for about 2 seconds, then Follow.
- Do not count 19-24 Dec Reels against any topic or look: the Meta app was only published on 25 Dec, so almost nobody could see them.

## Monthly review (owner, 26 Dec 2026: "ek achha idea jo bataya hai wo kar do"), on the 1st for the month before
1. Facebook workflow `action=views` -> `fb.jsonl` (as for the sheet). `vidiq_balance`; if 100+ credits, `vidiq_channel_videos` with popular=true for @explainerwithmr (short, long),
   ScaleScope (short), NeonPulse2D only once it has more than 15 videos = 15 to 20 credits, because `research/stats` keeps only 15 videos per channel. Write them to `extra.jsonl` (format in the script).
2. `python3 studio_agent/monthly_review.py fb.jsonl <YYYY-MM> extra.jsonl` = the tables. Then think: what do the winners share that the weak ones do not? Say how small the numbers are.
   Compare with the month before in `research/monthly/`. Did January's advice work?
3. Write `research/monthly/<YYYY-MM>.md` (same shape as 2026-12.md) and update "What won last month" above. Commit + push on `fb-reels-videos`.
4. For the YouTube channels only report; do not change their videos, plans or tasks from here.
5. Owner: short Roman Urdu report, one table (outlet, what won, what to do more), no jargon.

## Owner's views sheet (25 Dec 2026): update it every day, after the health check
Private Google Sheet "Channels ke views" in the owner's Drive (find it by title with the Drive connector; never commit its link, never share it, never make a second one).
1. Run the Facebook workflow on `fb-reels-videos` with `action=views` (read-only); save the JSON after each `VIEWS ` in the log to `fb.jsonl` in the scratchpad (`gh run view <id> --log | grep -o "VIEWS {.*" | cut -c7-`).
2. `git fetch origin main`, then `python3 studio_agent/views_sheet.py row fb.jsonl` = today's row. Read column A of the tab `Roz ke views`:
   if today's date is already the last row, overwrite that row (`update_values`), else append it (`append_values`, range `'Roz ke views'!A1`). One row per date; the tab `Khulasa` calculates itself.
3. Sundays only: `python3 studio_agent/views_sheet.py videos fb.jsonl` and write it to `Videos!A2` (`update_values`).
4. Read `Khulasa!A1:E12` back and put "Naye views" per outlet in the report in one line, with the sheet's link. If Sheets is not connected, skip and say so.

## Search words on every new Reel (owner, 31 Dec 2026), Pages 1, 2 and 4
- `info.json` gets `"search"`: the 2 to 6 words people type ("why do crows remember"). The description's FIRST sentence is that question or
  phrase in plain words (first 125 characters, the part shown before "See more"); the facts follow. Do not say the same question twice.
- 3 hashtags: the exact subject first (#crows), then its group (#birds), then the Page's niche (#wildlife / #space / #health). Never only broad ones.
- Page 4: same text as the YouTube Short, plus `"search"`.
- `preflight.py` says NOT READY without it (`facebook.search_problems`). Older Reels: `studio_agent/facebook_text.py`, action `text`
  (folder = `dump` or `research/seo/fb_texts.json`).

## Hook on every new Reel, Pages 1 and 2 (owner, 31 Dec 2026)
Follow `docs/HOOKS.md` before the script is fixed: 10 first lines in 3 shapes, choose by the picture at second 0 and 2, not by the words.
One big moving thing in the middle at second 0 (Page 2: a real animal that moves in frame 1), the subject named in the first line, a new picture with the first fact at 2 to 6 s,
the answer by two thirds, the last picture meets the first. `info.json` needs `"hook"` (`studio_agent/hook_score.py`, 9 of 10). The checker is the minimum: look at stills 0, 0.5, 1, 2, 4, 6 s.
**Then the story (owner, 1 Jan 2027): `docs/STORY.md`.** Something true at stake, the next thing starts before the last one is over (first at second 3 to 7, then at most every 9 s), one turn where the guess is wrong, the end meets the start.
Never "Day one" / "Rewind" / the question again at second 4 to 9. `info.json` needs `"story"` (`studio_agent/story_score.py`; check the words with `--timeline reels/<folder>/timeline.json`). Page 4 is exempt.
Log the hook shape in `reels/LOG.md`. Page 4 is exempt.
