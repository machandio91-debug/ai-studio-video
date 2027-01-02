# Three Longs made again by the new rules (owner, 2 Jan 2027)
Owner: "10/17/24 in teeno long videos ko new rules k mutabiq bana kar upload karna hai, Monday ko ya usi din subha, jaise sahi lage aap ko."
Owner changed the days the same day ("4 ko 11 kar do 11 ko 18 kar do aur 18 wale ko bhi aise he"): **Mondays 11, 18 and 25 Jan: made from 9:15 AM PKT, published the same night 10 PM.** The old copies were re-timed one day later to match.
**Deadline that day:** new copy scheduled and old copy private by 8 PM PKT. Not ready or not good enough by then: stop, leave the old copy, it publishes at 10 PM; tell the owner. Never let both go public.

| Make on (PKT) | Publishes (stays the same) | Old copy | Topic |
|---|---|---|---|
| Mon 11 Jan | Mon 11 Jan 10 PM (`2027-01-11T17:00:00Z`) | `XpMF5TytUng` (`air_long`) | Earth loses its air |
| Mon 18 Jan | Mon 18 Jan 10 PM (`2027-01-18T17:00:00Z`) | `uQPXJspwtYU` (`moons_long`) | Moons of the solar system |
| Mon 25 Jan | Mon 25 Jan 10 PM (`2027-01-25T17:00:00Z`) | `haSawK8unhE` (`speed10_long`) | 10x faster |

**What is wrong with all three now:** numbered ladder ("Step one... eight", "Stop one... nine", "Minute one... nine") with the same frame: hook, "Here are the rules", steps, "Version one / two", a list of everything again at the end.
That is the shape the channel check took down 12 Shorts for. Air and Moons also have no Subscribe line, story, hook, strategy, gate, search, playlist or timeline, and their old tunes came from the tool whose seed did nothing.

**Every remake (a new video, not a patched one):**
- Full `DAILY_SOP.md` Long steps with the vidIQ GATE (credits under 50 = stop), retention report from the private repo first, then script, voice, picture, music.
- Same topic and same publish time. New script, new title, new cover, new look, new tune (style + seed not in the last 5). Facts checked again; old facts header is only a starting point.
- **No** "Here are the rules", no numbered steps / stops / minutes, no "Version one / two" chapter, no recap list, no "A or B?" ending. Structure and ending different from the Long before it.
- Owner's cloned voice, 8 to 12 min, `docs/STORY.md` (first new thing at second 10 to 30, then at most every 75 s, one turn where the guess is wrong), danger said aloud, Subscribe button + a new spoken line, mix 18 to 22 dB.
- New folder `ready/<topic>2_long`; preflight READY with an honest gate.

Starting ideas (change them if the research gives something better):
- **Air:** a story of one ordinary day while the air leaks away: when do YOU notice? Not on a beach (3 Jan Long is a beach).
- **Moons:** one question, one answer: where could you really stay alive? Fewer moons, each one a clue that kills the last guess.
- **10x:** a story with one goal: catch the light of your own torch. The turn: the faster you go, the less you gain on it.

**Swap order:** upload new (same publish time) -> check it is scheduled, cover, subtitles, playlist, AI label ON -> care file with the old id, dry run, then private -> `care_file=list`: exactly one Long in that slot. Never delete.
Anything fails or the video is not good enough: the old copy stays scheduled, tell the owner plainly.
YouTube quota resets 1 PM PKT: upload after that if an upload or subtitle step says quota.
Comment 15 min after each goes public (send_later), owner pins it.

**Upload check since 3 Jan (PR 94):** the upload workflow runs the full preflight with the newest rules from main. The old copy of the same topic is still scheduled at that moment, so if only that blocks the new one, add
`"replacement_ok": "owner, 2 Jan 2027: 10/17/24 in teeno long videos ko new rules k mutabiq bana kar upload karna hai"` to `info.json` (true here: the owner asked for these three new copies). Any other problem is fixed in the video, never with a false value.
Note: `replacement_ok` only skips a row with the **same title**. If the new title trips the "same topic" check because of the old copy: when the new video is finished and everything else is READY, take the old copy off the schedule first, run the "Channel Stats" workflow, then upload. If the upload then fails, put the old copy back on its time (re-time workflow + `ai_on_ids`) before 8 PM PKT. Do not upload under the old title and rename afterwards.
