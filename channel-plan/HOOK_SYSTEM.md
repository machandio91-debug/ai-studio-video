# @explainerwithmr – HOOK SYSTEM (owner request 18 Dec 2026, LOCKED)

Owner: "Hook aur bhi achha, bahtreen… aisa channel banana hai jo croron me aik ho."
Every Short and Long hook is written with this file, scored, and checked by `channel-plan/tools/hook_check.py`
**before TTS**. A hook that fails is rewritten. (Part of DAILY_SOP Step 3.)

## What the 1M+ videos actually do (studied, not copied)
Studied 18 Dec: Miko "What If You Grew Up in 100x Gravity?" (4.5M in 7 days, 50K-sub channel), OrbitRot merges
(86K in 1 day, 110-sub channel), OmegaIF planet falls (219K in 3 days), Price of Power body Shorts (598K from 52 subs).
Their first 30 seconds, mechanism by mechanism:
1. **Start at the END, not the start.** Miko opens at the climax ("The strongest hero on Earth is about to crush you on
   live television"). The premise ("you grew up in 100x gravity") comes only at 0:33, *after* we have seen what it does.
2. **One "wrong" calm detail** inside the chaos ("You haven't taken your hands out of your pockets"). The brain
   asks *why?* → open loop → keeps watching.
3. **Three fast escalating beats**, each bigger than the last, each one picture ("faster than sound… forty floors of
   glass… sixty tonnes of bronze").
4. **A flip line** that turns expectation over ("It's over. You're safe." / "That was one drop of water.").
5. **The premise as a shock comparison** with one concrete number ("a drop hits the floor at 200 km/h").
6. **Rewind** to the beginning ("Which is why, at five years old…"), so the rest of the video is the answer.
7. Short sentences (avg ≤ 10 words), "you" in almost every line, zero "today we will learn", zero intro, zero logo.

## The 5 hook templates (pick ONE per video, never the same twice in a row)
| # | Name | Shape (Long: ≤ 40 s, Short: first line ≤ 9 words, ≤ 3 s) |
|---|---|---|
| H1 | **END FIRST** | Show the most extreme moment of the whole video as if it is happening now → calm wrong detail → "How did we get here? <time> ago, <premise>." |
| H2 | **IMPOSSIBLE NUMBER** | One number that sounds wrong ("You weigh 250 kilos, and you haven't eaten a thing.") → 2 bigger beats → flip → premise. |
| H3 | **COUNTDOWN / CLOCK** | "You have <N> seconds." + the danger already on screen → each beat a tick → flip at the end of the hook. |
| H4 | **YOU vs SOMETHING HUGE** | You (small) face something enormous, and the twist is that *you* win / survive / feel nothing ("Jupiter falls on you. You don't feel a thing… yet."). |
| H5 | **WRONG ANSWER** | State what everyone believes, then break it in one line ("Everyone thinks you'd fall off the edge. You'd walk down it."). |

## The 10-point hook score (must score ≥ 8 before TTS; write the score in the plan entry)
1. First sentence ≤ 9 words (Short) / ≤ 14 words (Long), contains **you/your**.
2. Something extreme is **already happening** in the first sentence (no set-up, no "imagine", no "what if" question to start).
3. A **number or concrete size** inside the first 2 sentences.
4. A **calm/wrong detail or contradiction** (open loop) in the first 3 sentences.
5. **Three escalating beats**, each a new picture on screen (a new visual every 2–3 s on Shorts, every 5–8 s in the long's hook).
6. A **flip line** (≤ 6 words) before the premise.
7. **Premise stated in one sentence**, after the flip, by 0:20 (Long) / 0:06 (Short).
8. **Promises** (Long: 3, Short: 1) that are 100 % answered in the video (no clickbait).
9. Average sentence length in the hook ≤ 10 words; no word over 4 syllables unless it is the topic.
10. **Frame 1 = the thumbnail moment** (same hero, same number), so click → no "where is it?" drop.

Banned in the first 15 s: "Today", "In this video", "Let's", "Have you ever wondered", "Imagine", "Hi/Hello", channel name,
"subscribe", slow fade-in, a black/empty first frame, the title read out loud.

## Visual hook rules (Remotion)
- Frame 0 is never empty: the hero + the danger + one big number are visible at t = 0 (no fade-in on the first scene).
- A camera move or impact every beat (shake, zoom punch 1.0 → 1.08, flash) synced to the beat's word with `w('word')`.
- Big kinetic number on the flip line (scale pop), sfx hit on each beat, music drops out for 0.4 s right before the premise
  line (silence = attention), then comes back.
- Shorts: the loop. The last frame must cut back into frame 0 (same picture), so the replay feels seamless.

## Before/after examples (our own videos)
**Short – Flat Edge (Short #19, H5 version):**
- Before: "Earth just turned flat. Walk to the edge."
- After: "You walk off the edge of a flat Earth. You don't fall." (flip already inside) → beats: 1/5 gravity, 8 % air, hill, oceans → twist.

**Long – 8 Planets Merge (Long #16, H1/H2 version):**
- Before: "You are standing on Earth, and the sky is falling. Not clouds. Not rocks. A planet…"
- After: "You weigh two hundred and fifty kilos, and you haven't moved an inch. The ground under you is glowing red. The sky is
  one giant striped cloud. And a minute ago, you weighed seventy. (flip) This isn't Earth anymore. (premise) Every planet in
  the solar system just landed on top of it, one by one. Rewind to the first one." + 3 promises.

## How to use (every video)
1. Write 3 hooks from 3 different templates in `script.py` as comments (`# HOOK A/B/C`).
2. Run `python3 channel-plan/tools/hook_check.py pipelines/<folder>/script.py [--short]`. The best-scoring one (≥ 8) goes into SCENES.
3. Write in the plan entry: `Hook: H<n> <name>, score <x>/10`.
4. After 48 h, `channel_stats` / vidIQ: if a video's views per hour are under our median, note which template it used.
   Every Sunday (weekly stats task) rank templates by results, and use the winners more.
