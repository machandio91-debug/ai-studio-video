# Story after the hook, for every channel and Page (owner, 1 Jan 2027: "han laga do")

The hook (`docs/HOOKS.md`) wins the first 3 seconds. This keeps viewers after it. Applies to every NEW Short, Reel and Long, in every chat; videos already made stay.
Proof and sources: `research/hooks/2027-01-01_story.md`. **25 of our 26 measured Shorts lose viewers between second 4 and 9**, when the hook is over and the video starts to explain.

## The four steps
| Step | What it means for us | How we do it |
|---|---|---|
| **1. Stakes** | It happens to someone, and something can be lost, won or found out | "You" or one animal / object, one real risk or goal, time if there is any ("38 minutes", "one breath"). Only what is true: no fear, no invented person |
| **2. Big question** | One open question until the last third | The first line of the hook. Do not ask it again at second 5 |
| **3. Turn** | The viewer expects A, we show B, once, at about half to two thirds | The obvious guess loses ("the cheetah is not the fastest"). True and fair, never a trick |
| **4. Re-hook** | The next thing starts BEFORE the last one is finished | Show the new picture on the last word of the old fact. Something new at most every 9 seconds (Long: 75), the first one between second 3 and 7 |

**Link the parts with "but" or "so", never with "and then".** If "and then" fits between two parts, one of them can go.

## Seconds 4 to 9
- **Go on, do not go back.** Lost 28 to 56 points there: "Rewind.", "Day one.", "Minute one.", "So where does fat go?". Lost 9 to 15: "On Mars, the same jump...", "One, you weigh double".
- Explaining comes later, and while something moves. A definition is never the second thing a viewer gets.

## Re-hooks we can use (new words each time, never the same kind twice in a row on a channel)
the same test somewhere more extreme · the number jumps · "but there is a problem" (only a real one) · the guess turns out wrong · an exception · we look inside ·
before and after · the camera dives to another scale · a short human reaction ("Oh. Oh no.": @explainerwithmr's own) · the picture of second 0 comes back changed

| Outlet | Fits best |
|---|---|
| @explainerwithmr | the same body in the next, harder place; the short reaction line once |
| @ScaleScopeShort | the next object slides in while the last one is still growing; the favourite loses |
| @NeonPulse2D | what the viewer feels now, then why, then one thing to try; no fear, no cure |
| FB Science Wonders | the next world or step; the strangest last |
| FB Nature & Wildlife World | what the animal does next, then the reason; never invent a goal for the animal |
| Long videos | every chapter ends with the next chapter's question, one sentence |

## Steps
1. Write the **first and the last line first**. Then the parts between them, one line each, with "but" / "so" between them.
2. Put the strongest fact last and the second strongest at second 4 to 7.
3. After the voice: `python studio_agent/story_score.py --timeline <timeline.json>` shows what is said in seconds 4 to 9.
4. Look at the stills of second 4, 6 and 8: does each show something new?
5. `info.json` (`preflight.py` says NOT READY without it):
```json
"story": {"stake": "you fall for 38 minutes and may never reach the other side",
          "turns": [{"at": 4.5, "new": "the walls start to glow"}, {"at": 13, "new": "in the middle you weigh nothing", "but": true}, {"at": 21, "new": "gravity pulls you back"}],
          "end": "you are back at the hole you jumped into"}
```
   Write what the finished video really does. An invented value only hides a weak middle from us.
6. **Learn:** on the weekly check compare the drop at second 4 to 9 in `retention/<channel>.md` in the private repo `studio-private-reports` with the table in the research file.

## Never
"Wait for the end", a question the video does not answer, a made-up danger or person, a twist that is not true, "comment WORD and I send you..." (Facebook calls that engagement bait).
Variety still counts (`variety.py`): these are four jobs, not one template. Change the kind of stake, turn and re-hook from video to video.
