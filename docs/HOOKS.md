# Hooks for every channel and Page (owner, 31 Dec 2026)

Owner: "hook per jitna ho sake utni mehnat karo." Applies to every NEW Short, Reel and Long, in every chat. Videos already made stay as they are.
Proof and numbers: `research/hooks/2026-12-31.md`. @explainerwithmr also keeps its own `channel-plan/HOOK_SYSTEM.md`.
**The checker is a minimum, not a promise of views.** On 19 of our Shorts the words alone did not decide who stayed. The first picture mattered more.

## The first 6 seconds
| Second | What the viewer gets | Our proof |
|---|---|---|
| **0** | ONE big thing in the middle (body, animal, planet, object), already moving. Understood without sound and without reading | Kept viewers: jumping figure, big eye, bending neck, body under gravity. Lost them: a tiny climber, a tiny figure on the Earth, dials and labels |
| **0 to 2.5** | One plain first line, max 10 words, that says exactly what the picture shows and names the subject | "Where does belly fat go?" type: 4.7M. Our riddle on the same topic ("Your sweat isn't your fat melting"): 131 views |
| **by 2** | Something visibly happens: it bends, falls, changes colour, grows, splits | 6 of our 7 best kept Shorts change 12%+ of the picture; only 2 of the 8 others do |
| **2 to 6** | A NEW picture with the first real fact | Never "Rewind", "Day one", "Minute one", a definition or a well-known first step: that is where we lose 25 to 36 points |
| **by 2/3 of the video** | The first line is answered. The best fact comes last, and the last picture meets the first one again | All three winners we watched picture by picture end where they began |

**After the hook: `docs/STORY.md`** (seconds 4 to 9 are where we lose most viewers).

## Five shapes (never the same as the last video of that channel)
1. **Plain question** the viewer could type: "Can a fish drown?"
2. **Do it now:** "Hold your breath. Your heart just slowed down."
3. **It is happening to you:** "Your bones are being eaten right now."
4. **One wrong-sounding fact:** "A shark can be older than the USA."
5. **Real scene:** the strange thing is on screen, the line only says what it is: "This bird is using fire."

(Examples show the shape only. Check every fact, write a new line each time, never use these lines.)

## What fits where
| Outlet | Works best | Watch out |
|---|---|---|
| @explainerwithmr | 3 and 1, the body or planet fills the screen | no "Rewind" in Shorts; no small figure in a wide view |
| @ScaleScopeShort | 1 as big top text (often no voice); show the giant for a second, then start at the smallest thing | a new object every 1 to 2 s; real sizes only |
| @NeonPulse2D | 1 and 2 on the viewer's own body | say the myth as a question, not as a riddle; no fear, no cure, no doctor character |
| FB Science Wonders | 1 and 3 | the description starts with the same question |
| FB Nature & Wildlife World | 5 and 1, a real animal moving in frame 1 | never claim a stock animal is the animal of the study |
| FB Neon Pulse 2D | gets the YouTube Short as it is | hook is scored there |

## Steps
1. Write **10 first lines** in at least 3 shapes. Say each as a stranger scrolling: is it clear at once what this is about?
2. Test the words: `python studio_agent/hook_score.py --line "..." --next "..."`
3. For the best 2, draw or render the frame at second 0 and second 2. **Cover the text with your hand: is it still clear what is happening?** Pick by picture, not by words.
4. After the render, look at stills at 0, 0.5, 1, 2, 4 and 6 s.
5. Put it in `info.json` (`preflight.py` says NOT READY without it, or under 9 of 10, or when the picture stands still):
```json
"hook": {"line": "first sentence as spoken", "next": "second sentence as spoken", "subject": "one word of the topic",
         "first_picture": "the one big thing at second 0 and what it does",
         "others": ["other line 1", "other line 2"],
         "second_picture": {"at": 4, "what": "the new picture at that second"}, "answer_at": 14}
```
   Write what the finished video really does. A made-up value only hides a weak hook from us.
6. **Learn:** the evening retention report shows "Stayed (about)" and the first drop. On the weekly check write one line in the channel's log: hook shape, stayed, first drop.
   From about 100 views on. Under that it is chance.

## Never
Fear ("silent killer"), fake secrets ("doctors won't tell you"), "wait for the end", "stop scrolling", invented personal stories, a question the video does not answer,
another creator's line. The checker stops the common ones.
