---
name: viral-research
description: Study what is going viral in our niche with vidIQ and turn it into a reusable formula (hook, beats, title shape, thumbnail pattern), check one of our own YouTube channels for monetization risk (template-made, repetitive, reused content), read a retention graph (where viewers leave and what to change), or see our channel the way a YouTube reviewer would. Use when a daily topic or script needs a proven structure, when a channel gets few views, when the owner asks "viral kaise", "winner study", "risk check", "retention", "log kahan chhor rahe hain", "reviewer view" or "monetize hoga ya nahi".
---

# Viral research and risk check (runs on our own vidIQ plan)

Method adapted from [TubeLabHQ/youtube-research-skills](https://github.com/TubeLabHQ/youtube-research-skills) (MIT, (c) 2026 TubeLab).
We do not use their paid data: every step runs on vidIQ, our stats files and our own scripts. CLAUDE.md, the channel playbook and
`docs/DAILY_ROADMAP.md` always win over this file. No repo knows YouTube's real algorithm: this is evidence from winners, not a guarantee.

## Credits first
- `vidiq_balance` (free). Under 300 before the reset: only the daily roadmap steps. Under 50: stop.
- Reuse outliers and transcripts already logged in `research/<channel>.md` or in this chat before a new call.
- One study: at most 25 credits. Use it when needed (new format, weak week, weekly review), not on every video.

## A. Winner study
1. **Find** (5): `vidiq_outliers`, our niche, right `contentType`. Judge by breakout score, not raw views. Follow the channel playbook's
   own reference rule (@explainerwithmr: 1M+ views). For small channels like ours also look at `maxSubscribers` 100000.
   Skip re-uploads, brand characters, horror bait and titles that do not match the video.
2. **Read** (5 each, 1-2 winners): `vidiq_video_transcript`. Write the words of the first 3 seconds (Short) or 30 seconds (Long) in your notes only.
3. **Tag every beat** with one type: hook, promise, stakes, open loop, proof, re-hook, mini-payoff, payoff, call to action. Add the time.
4. **Compare with a weak one:** our own weakest recent video on the same channel (free: `research/stats/<channel>.md` + its script).
   Say in one sentence what the winner's opening does that ours does not.
5. **Title formula:** the winner's title with its slots marked, for example "How many {small} to cover {big}?".
   *Proven* = two or more outliers from different channels use it. *Untested* = one. Write our title ourselves, then run `content_rules.py`.
6. **Thumbnail pattern:** one pattern for what is new in the video + one for the problem viewers already know. Do not repeat the title's words.
7. **Log one line** in `research/<channel>.md`: winner link, breakout, beat order, title formula, proven or untested, what we changed.

**Ready structures:** `references/proof-structure.md` (pattern trap, same test bigger, ladder of proof). Read it when a topic is about how we know something, or when the last videos all used one shape.

Take the structure only. Never its lines, clips, characters, logo or look.

## B. Risk check (per channel, about once a month or when a format is repeated)
1. `python .claude/skills/viral-research/scripts/risk_check.py <channel>`: counts title shapes and lengths from the daily stats (free).
2. Read `docs/YPP_RULES.md` and YouTube's current rules: https://support.google.com/youtube/answer/1311392 (update the file when they changed). If the network blocks it, use WebSearch and say so.
3. Look, do not guess: a contact sheet of the last 15-25 covers and five scripts side by side. A video counts as repetitive when
   - its script would still work with the names and numbers swapped into an earlier one, or it follows the same beat order and ending;
   - its cover and screen layout are the same as the others with one object changed.
4. Also check: footage that is not ours, topics made twice (Short + Long, v2 uploads), realistic AI without disclosure,
   health advice from a pretend expert, and whether the About text says who makes the videos.
5. Score the worst section. Two videos or under a tenth: low. More: medium. Over half: high. Drop one level when the newest ten are clearly better.
   Say it is our own judgement. YouTube decides, and termination risk cannot be scored with our data.
6. Save to `research/risk/<YYYY-MM-DD>.md`: score, proof with links, top 3 fixes. Read the latest file there before planning a new video.
7. Look-alike videos: list their ids in a care JSON and run `studio_agent/channel_care.py` (private, never delete) after the owner says yes.

## C. Retention check (when the owner sends a Studio graph, or a video did much worse than usual)
Method adapted from [ravsau/youtuber-skills](https://github.com/ravsau/youtuber-skills) (MIT, (c) 2026 CloudYeti).
1. **Get the curve.** First `retention/<channel>.md` in the private repo `studio-private-reports` (attach it with `add_repo`, read only; never copy its numbers into this public repo; made every evening by itself, with the drops and the words said there). Not there, or the video is missing: owner's screenshot: YouTube Studio app → the video → Analytics → Engagement (Shorts: also "Viewed vs swiped away").
   For a channel connected in vidIQ try the `vidiq:vidiq-retention-analysis` skill first (check the credits). Never guess a curve.
   The report's "Stayed (about)" = engaged views / all views, near to Studio's "Stayed to watch" (YouTube does not give that one to tools).
   Low stayed = first frame and first words are weak; low watched = the middle is slow. Compare only our own Shorts with each other.
2. **Too small?** Under about 100 views the graph jumps by chance: say so and do not change the format because of it.
3. **Name the shape:** cliff (most leave at the start), slow slide, a bump (people rewatch) or flat.
4. **Find the drops** steeper than the parts around them. Open our own mp4 / script at that second and write what is on screen and said there.
5. **Compare with our own videos first** (last 5 of the same channel and length). As a rough guide only, from that repo and not from YouTube:
   Shorts under 50% average viewed is a problem, 70%+ is good; 5-15 min videos under 30% is a problem, 40%+ is good.
6. **Give at most 3 fixes,** each with a second and one change on screen ("0:04 the title card: cut it, start on the falling rock").
   A published video cannot be re-cut: the fixes go into the NEXT video. Never delete and re-upload.
7. A bump worth a Short of its own? Only on a new topic by the 14-day rule. Log one line in `research/<channel>.md`.

## D. Reviewer View (once a month per channel, and always before applying for monetization)
Idea from [enricpedro/factum-skills](https://github.com/enricpedro/factum-skills) "Reviewer View" by Enric (x.com/enricpedro), Factum Club (factumclub.com), MIT.
It follows a Google patent (US 12432420 B2) that describes a reviewer's screen. A patent shows what was filed, not what YouTube really runs.
1. **Facts (free):** workflow "Channel Stats" with `review` = true → `research/review/<channel>_facts.md` (newest 20 + 10 most viewed public videos).
2. **Read** the About text, all titles and descriptions, and the full words of the newest 5 videos (our script files; ScaleScope: the on-screen text). Look at the covers.
3. **Answer like a stranger,** short, each answer with the videos it rests on:
   what is this channel about · the last five titles · likes and comments per 1,000 views (plain numbers; no official "interaction score" is known) ·
   the most common subjects, counted ("7 of 20") · is it for kids · ads / sponsor mentions · any swear words.
4. **What a reviewer would notice:** at most six lines with proof, the good ones too ("4 of the last 5 titles open with the same words").
   No score, no percentage, no "you will be monetized". What we cannot see (strikes, reports, account data): say so.
5. **Is a person visible?** Write which steps the owner really does (own voice, picks, checks, answers). Only true things. Never hide a problem from a reviewer: fix it.
6. Save `research/review/<channel>_<YYYY-MM-DD>.md`: answers, noticed, top 3 fixes. Part B gives the risk level, part D shows the first impression.
