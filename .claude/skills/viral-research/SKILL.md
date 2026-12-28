---
name: viral-research
description: Study what is going viral in our niche with vidIQ and turn it into a reusable formula (hook, beats, title shape, thumbnail pattern), or check one of our own YouTube channels for monetization risk (template-made, repetitive, reused content). Use when a daily topic or script needs a proven structure, when a channel gets few views, when the owner asks "viral kaise", "winner study", "risk check" or "monetize hoga ya nahi".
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
2. Read YouTube's current rules: https://support.google.com/youtube/answer/1311392 . If the network blocks it, use WebSearch and say so.
3. Look, do not guess: a contact sheet of the last 15-25 covers and five scripts side by side. A video counts as repetitive when
   - its script would still work with the names and numbers swapped into an earlier one, or it follows the same beat order and ending;
   - its cover and screen layout are the same as the others with one object changed.
4. Also check: footage that is not ours, topics made twice (Short + Long, v2 uploads), realistic AI without disclosure,
   health advice from a pretend expert, and whether the About text says who makes the videos.
5. Score the worst section. Two videos or under a tenth: low. More: medium. Over half: high. Drop one level when the newest ten are clearly better.
   Say it is our own judgement. YouTube decides, and termination risk cannot be scored with our data.
6. Save to `research/risk/<YYYY-MM-DD>.md`: score, proof with links, top 3 fixes. Read the latest file there before planning a new video.
7. Look-alike videos: list their ids in a care JSON and run `studio_agent/channel_care.py` (private, never delete) after the owner says yes.
