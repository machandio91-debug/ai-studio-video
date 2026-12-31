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

## The 6 hook templates (H6 added 20 Dec, see the study below; pick ONE per video, never the same twice in a row)
| # | Name | Shape (Long: ≤ 40 s, Short: first line ≤ 9 words, ≤ 3 s) |
|---|---|---|
| H1 | **END FIRST** | Show the most extreme moment of the whole video as if it is happening now → calm wrong detail → "How did we get here? <time> ago, <premise>." |
| H2 | **IMPOSSIBLE NUMBER** | One number that sounds wrong ("You weigh 250 kilos, and you haven't eaten a thing.") → 2 bigger beats → flip → premise. |
| H3 | **COUNTDOWN / CLOCK** | "You have <N> seconds." + the danger already on screen → each beat a tick → flip at the end of the hook. |
| H4 | **YOU vs SOMETHING HUGE** | You (small) face something enormous, and the twist is that *you* win / survive / feel nothing ("Jupiter falls on you. You don't feel a thing… yet."). |
| H5 | **WRONG ANSWER** | State what everyone believes, then break it in one line ("Everyone thinks you'd fall off the edge. You'd walk down it."). |

## The 10-point hook score (must score ≥ 9 before TTS – owner 21 Dec; write the score in the plan entry)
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
  The Subscribe button sits on the last ~3 s; speak the line only if the loop still works (`docs/CTA.md`).

## Before/after examples (our own videos)
**Short – Flat Edge (Short #19, H5 version):**
- Before: "Earth just turned flat. Walk to the edge."
- After: "You walk off the edge of a flat Earth. You don't fall." (flip already inside) → beats: 1/5 gravity, 8 % air, hill, oceans → twist.

**Long – 8 Planets Merge (Long #16, H1/H2 version):**
- Before: "You are standing on Earth, and the sky is falling. Not clouds. Not rocks. A planet…"
- After: "You weigh two hundred and fifty kilos, and you haven't moved an inch. The ground under you is glowing red. The sky is
  one giant striped cloud. And a minute ago, you weighed seventy. (flip) This isn't Earth anymore. (premise) Every planet in
  the solar system just landed on top of it, one by one. Rewind to the first one." + 3 promises.

## Study 27 Dec: Kurzgesagt (10.3M) + ASTRO ALEXANDRA (fastest-growing similar space channel) – vidIQ weekly hook watch
Mechanism only – never their words, characters, art or music.
- **Villain-name reveal (Kurzgesagt "The Most Terrifying Virus on Earth", 15 Dec, 10.3M):** opens on a scary nickname + damage numbers
  in short present-tense lines, and only names the familiar thing ~55 s in. For our Shorts: say what it DOES to your body first, name it at
  the twist ("…it was a black hole, smaller than an atom" in Short #28 already works this way).
- **"It just happened" + myth question (ASTRO ALEXANDRA, 797K subs, +4.8% views in 30 days):** her biggest Shorts are fresh real events
  (new mini moon 1.75M) and a myth asked as a question ("Did NASA lose the technology…?" 1.4M; moon-landing debunk 27.8M). For us: when a
  real 2026 space event fits "what would it do to YOU", open on "This happened last week." (hedged, sourced).

## Study 20 Dec: Kurzgesagt (25.8M) + Beyond the Observable Universe (2.1M, fastest-growing space Shorts) – vidIQ
Owner (20 Dec): "Is channel ke hook, music isi tarah ke hon… isi niche ke aur channels bhi check karte raho, hook par zor do."
Studied (genre/mechanism only – never their words, characters, art or music): Kurzgesagt "Something Is Very Wrong Inside
Neptune" (8.4M in 19 days) and "Why Humanity Will Never Leave The Solar System" (12.2M, 2.2x breakout); Beyond the
Observable Universe Shorts ("What Actually Rains on Each Planet?" 20.3M, "The Rarest Planet Ever Found" 30.4M).

**What Kurzgesagt does in the first 20 seconds (after their ad line):**
1. **A bold claim about YOU, as a fact, in ≤ 6 words.** "You know nothing about Neptune." / "You will never leave the solar
   system." No question, no "imagine". It challenges the viewer, so they stay to prove it wrong.
2. **Scope ladder in the next 2 lines:** you → nobody alive → maybe no human ever → maybe no alien either. Each line makes the
   claim bigger.
3. **The question the viewer now has, said out loud:** "Ok, but how can this be?" Then the promise: "today you will learn
   something genuinely new".
4. **Honesty line** early: "well-researched, educated speculation". It builds trust (and keeps us honest).
5. **Senses, present tense, second person:** what you HEAR ("a hiss, like a distant highway at night"), feel (cold, wind like a
   bullet train), see. Not facts read out: an experience.
6. **Everyday anchors for every big number:** "around the world in 4 minutes", "like running into a grenade".
7. **Mid-video re-hook = a deflate beat:** "We reach it in… 2,500 years. Oh. Oh no." A short emotional reaction line every
   2–3 minutes, right where viewers usually drop.
8. **Chapter titles are claims, not labels:** "You Don't Understand How Large Space Is." (We use them as chapter cards.)
9. Ending: two versions of the truth + a warm wonder line ("what a gift to have so many secrets left").

**Their music/sound (genre, made by us with code, never their tracks):** a soft synth pad is always under the voice; every
action has its own sound (whoosh, hit, hiss); the bed changes texture per place (quiet and thin high up → a low roar deeper);
music swells on a reveal and nearly stops before the key line. Our `explainer_music` + sfx + sidechain already do most of
this. New rule: **each scene gets one "sound of the place" layer** (wind hiss, roar, crackle, hum) in `audio.py`, and the
music drops out for ~0.5 s before the big reveal line.

**What Beyond the Observable Universe does (Shorts):** 15–25 s, the comparison starts at frame 0 (no intro), one row per
planet, big labels, strong beat, title = a question or "X vs Y" ("What Actually Rains on Each Planet?"). Their biggest Shorts
have no voice at all; ours keep our own voice (channel rule), but the lesson is **speed: a new picture every 1–2 s and no set-up**.
Owner 20 Dec: comparison / "every planet" Shorts belong to the other channel (@ScaleScopeShort), NOT here. On
@explainerwithmr we only take the speed lesson; our Shorts stay "What If YOU…" stories.

### New template H6 – BOLD CLAIM (Kurzgesagt-type mechanism, our words)
Shape: "You will never <X>." (≤ 6 words, a fact about the viewer) → scope ladder (nobody alive / no human ever) → "But why?"
/ "How can that be?" → premise + promise. Example (ours): "You will never see a sunset on Earth again. Nobody will. … But
how?" Scores on check 1, 2, 4 and 6 by design; add a number in sentence 2 for check 3.
Use H6 in rotation with H1–H5 (never the same template twice in a row). Every Long also gets one "Oh. Oh no." deflate
re-hook around the middle, and chapter cards written as claims.

### New template H7 – PLAIN QUESTION (31 Dec 2026, owner asked for more work on hooks; `docs/HOOKS.md`)
Shape: the title's question in ≤ 10 words, over one big picture that already shows it happening → the first real fact by second 4 to 6 with a new picture → answer by two thirds → back to the first picture.
Six of the six explained 1M+ Shorts read that day name the topic in the first sentence, four as a plain question. So a short, complete question MAY open a Short now, also "What if".
Checks 4 and 6 can be weak here: then make the first fact the surprise. **In Shorts no "Rewind", "Day one", "Minute one" after the hook** (H1 too): that is where our viewers left (30 to 36 points).
Frame 0: one big subject, not a small figure in a wide view with dials.

## HOOK WORKSHOP (owner 21 Dec: "hook per be inteha mehnat, koi shikayat na ho") – replaces the old 3-hook step
The hook gets the most time of any part of the video. No hook, no video.
1. **Study first (vidIQ, ~10 credits):** first 3–5 s of today's vidIQ winner + 2 more 1M+ space/physics Shorts from the last
   30 days (`vidiq_video_transcript`, first lines only). Write down each one's mechanism in one line (what is on screen at
   frame 0, first word, how fast the premise lands). Mechanism only: never their words, voice, characters or look.
2. **Write 10 hooks** in `script.py` as comments (`# HOOK 1..10`), from at least 4 different templates (H1–H6), none the
   same template as the last 2 videos. Each: first line ≤ 9 words (Short) / ≤ 14 (Long), "you" + the body, danger already happening.
3. **Score all 10** with `hook_check.py`; keep the top 3. Then read each top-3 hook out loud in your head as a stranger
   scrolling at 1 a.m.: would you stop? Would you wonder "and then?" Pick ONE. **Minimum score 9/10** (was 8).
4. **First 3 seconds check (all must be yes, else rewrite):** frame 0 = the thumbnail moment, already moving (no fade, no
   black, no logo, no title card) · first spoken word ≤ 0.2 s · ≤ 4 words of on-screen text · one sound hit on frame 0 ·
   the question the thumbnail asks is opened (not answered) · the premise lands by 0:03 (Short) / 0:20 (Long).
5. **After the cloned voice:** listen to the hook line first. It must sound alive, clear and fast (any "WARNING: best take
   only" on a hook line = re-take or reword). If the video's style is calm/suspense, the hook line still has energy.
6. **Stills check:** render frames at 0, 0.5, 1, 2 and 3 s and look at them together: is it clear in 1 s what is happening, and to whom?
7. **Report** to the owner: the chosen hook (text), template + score, why it won, and the 2 runner-ups.
8. **Learn:** every Sunday, rank our last 7 hooks by views per hour / "stayed to watch" (vidIQ analytics if available) and
   write the lesson in the Study section above. Use the winning mechanisms more.

## How to use (every video)
1. Run the HOOK WORKSHOP above (10 hooks, top 3, pick one ≥ 9/10).
2. Run `python3 channel-plan/tools/hook_check.py pipelines/<folder>/script.py [--short]`. Only a hook scoring ≥ 9 goes into SCENES.
3. Write in the plan entry: `Hook: H<n> <name>, score <x>/10`.
4. After 48 h, `channel_stats` / vidIQ: if a video's views per hour are under our median, note which template it used.
   Every Sunday (weekly stats task) rank templates by results, and use the winners more.

## Study 28 Dec (our own numbers)
- Short "The Sound That Can Burst Your Eardrums": 34% stayed to watch, 66% swiped away (good Shorts keep 60–70%+). The loss is in the first 1–2 s.
- Short "Can an Atom-Sized Black Hole Kill You?" (owner screenshot, 19 h, 29 Dec): 48% stayed, 52% swiped, 166 engaged views, flat after the first ~5 h. Better than 34%, still under 60–70%. Small sample. Likely cause (guess, not proven): pale notebook page with small drawings on frame 0. Next Shorts: one big hero + one big number, strong contrast, movement inside the first 0.5 s.
- Retention graph, "The Sound That Can Burst Your Eardrums" (owner screenshot, 43 h, 29 Dec): 33.9% stayed, average view 0:30 of 0:34 (88.5%), ~53% at the last second. So the story holds; the swipe at the start is the loss.
  Steepest fall is ~4 to ~8 s (~138% → 100%): "So how loud is too loud? Sixty decibels. Two people talking." After a burst eardrum we went back to something ordinary. (Values over 100% are replays, and part of the early fall is replays ending; small sample.)
- **Rule from it: no reset after the hook.** Seconds 4 to 9 must be stronger or stranger than the hook, never the calm lowest step (no "60 dB, two people talking", no definition, no "so how much is too much?"). A ladder starts at a step that already hurts.
  Same pattern in `research/retention/explainerwithmr.md` (29 Dec): all 13 Shorts with 100+ views drop between second 4 and 6 ("Rewind", "Day one", "Minute 1", "1G"). So before every script:
  read that report; put a SECOND surprise on screen and in the voice at 4 to 8 s; skip the step viewers already know; no "Rewind" / "Day 1" restart. Best watched: "Born on the Moon" (106%, one person's whole life, outcome at the end).
  Two different numbers: "stayed to watch" (Studio) = the first frame and first second; this curve = people who already stayed. Work on both.
  The report now also has "Stayed (about)" (engaged / all views; compare only our own Shorts): most = How High Can You Jump 63%, Born on the Moon 60%, Gravity Doubled 59% (a person's own body); least = Your Brain Paralyzes You 34%, 1 Hour Near a Black Hole 37%, You Fell 12,742 km 38%. Our reading, not proof: frame 0 = a body in trouble, already moving, short first words.
- **Endings** (one graph, "How High Can You Jump", 29 Dec; our reading, not proof): ~25 points lost at 36-38 s, after the best fact was over at 32 s and an 8 s closing part ran. So: biggest fact LAST; closing question + Subscribe line together max 2-3 s; the picture keeps moving under them.
- From now on: frame 0 shows the biggest number AND what it does to YOUR body; first word by 0.1 s; first spoken line 6–8 words (not 10–12).
- Long "What If Earth Suddenly Turned Flat? The First 2 Hours": avg view 2:59 (1:43 above usual) but CTR 1.4% after 13 h. Content works, packaging did not.
  Fixed 28 Dec: title "What If Earth Turned Flat Overnight?" + new cover (small round globe → arrow → big cracking flat disc, "FLAT NOW / 2 HOURS LEFT").
  Lesson for covers: show the change itself (before → after) in one picture; text = 2–3 plain words, never a number that needs the video to make sense ("862 KM / THE EDGE" did not).
