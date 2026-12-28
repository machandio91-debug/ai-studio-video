# "How do we know?" structure (studied 28 Dec 2026, owner's ask)

What we learned from how 3Blue1Brown (8.86M subscribers) builds a video: one long video and its two most-viewed Shorts, plus the
order of scenes in his public repo. **Structure only, in our own words.** His video code is CC BY-NC-SA (non-commercial) and our channels
are meant to earn: never download it into our work, never port a scene, copy a line, a picture idea or his pi characters. His tool Manim is MIT
and is in the `studio-tools` skill.

Use it when a topic needs it, not on every video (`studio_agent/variety.py` blocks the same structure twice in a row).

## Short A: pattern trap (his: 60 s, 17M views)
1. The first action starts at second 0. No greeting, no title card.
2. Do a simple thing once and show the result. Do it again, then again. The viewer starts to guess the pattern.
3. Ask for the guess in a few words.
4. Do it one more time: the pattern breaks. Hold on the wrong number.
5. One line on the lesson. Say honestly if the full reason does not fit.

Ours: 20-35 s, three quick steps then the break. In `variety`: `pattern trap`.

## Short B: same test, bigger (his: 60 s, 63M views)
1. One plain promise line, then the setup in one picture.
2. The smallest case, with a small number the viewer can count.
3. The same picture, only ONE thing made bigger. Count again. Once more.
4. The last line shows what the numbers were hiding. Stop there.

Ours: one picture that never changes, one thing that grows, a counter, and the surprise as the very last words. In `variety`: `one growing picture`.
The surprise must be true and sourced. No surprise = use another structure.

## Long: the ladder of proof (his: 28 min; ours 8-12 min)
1. **Open on the best moment** of the story in one line, then step back ("first we need...").
2. **The promise:** not "how big is it" but "how did anyone find out".
3. **3 to 5 rungs.** Each rung: the question → why it looks impossible → the clever trick, drawn → the answer → what it now lets us ask.
   The answer of one rung is the tool for the next, so nobody can leave in the middle.
4. **One wrong turn:** somebody had good reasons and was still wrong. It makes the right answer feel earned.
5. **When it is stuck, solve an easier version on screen**, then add the hard part back.
6. **Say how sure we are:** rough numbers, errors, what is only a story.
7. **The opening moment comes back**, now understood, and the last line opens the next question.

## Drawing habits worth keeping
- One idea per scene; the same object keeps its colour and place through the video.
- Change one thing at a time, so the eye knows where to look.
- Draw the wrong scale on purpose only when it helps, and say so on screen.
- Many short scenes in story order, side pictures in their own file: a fix does not mean rendering everything again.

## Where it fits
| Outlet | Good for |
|---|---|
| @explainerwithmr | Long = ladder of proof; Short = pattern trap told with "you" and your body |
| @ScaleScopeShort | Same test, bigger: one picture, one growing thing, no voice needed |
| @NeonPulse2D | Pattern trap for a belief ("more is better" until it is not), with a study for every step |
| FB Science Wonders | Same test, bigger, as a change from "A vs B vs C" |

Keep the channel's own hook rules, length, voice and look. After posting, compare it with the channel's usual views and note the result in
`research/<channel>.md`: until two of our own videos do well with it, it is *untested* for us.
