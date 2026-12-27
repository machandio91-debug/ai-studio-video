# Subscribe / Follow at the end of every video (owner, 27 Dec 2026)

Owner: every new video on every YouTube channel shows a **Subscribe** button, every Facebook Reel a **Follow** button, and the
narrator says it at the end in our own style when it fits. Applies to all chats and jobs, from the next new video on.
Videos already uploaded or scheduled stay as they are (never re-upload one just for this).

## The rule
1. **Button: always**, only at the end (last ~3 s of a Short / Reel, last ~10 s of a long). Never in the hook or the first 15 s.
2. **Spoken line: the default.** ONE short sentence (about 5 to 9 words, never over 14) in the channel's own narrator voice, tied to THIS video:
   what the viewer gets next, not "please like, share and subscribe". Say it right after the payoff.
3. **Button only** (no spoken line) when speech would spoil it: the last line must loop into the first one, the video already asks for a
   comment and a second ask is too much, or the Short would pass its length limit. Question + subscribe in one breath is fine.
4. **A new line every time.** The same sentence on every video is template content (`content_rules`, YouTube "repetitious content").
5. Honest only: no "subscribe or you will miss it", no "follow and win", no "comment YES", no promise we may not keep ("tomorrow part 2").
   Facebook lowers the reach of posts that beg for likes, shares, tags or comments.
6. Own drawing, no YouTube / Facebook logo. The button is a picture, nobody can click it inside a Short or Reel.
7. Look at a still of the last 2 seconds: the button must not cover captions, a face, a number or a label. Move it with `top` / `y`.

## Lines, for the tone only (write a new one)
| Outlet | Example |
|---|---|
| @explainerwithmr | "Subscribe, and we will fall into something worse." |
| @ScaleScopeShort | "Subscribe for the next size battle." |
| @NeonPulse2D | "Subscribe for one health myth at a time." |
| Desert (YouTube) | "Subscribe for more farms that should not exist." |
| FB Science Wonders | "Follow for more strange science." |
| FB Nature & Wildlife World | "Follow to meet the next strange animal." |
| FB Desert Crops World | "Follow for the next old desert trick." |

## How
- **Remotion (Shorts, longs):** make the line the last sentence of script.py, then
  `<CtaButton kind="subscribe" name="@channel" at={second the line starts} top={1180} />` from `remotion/src/components/CtaButton.tsx`,
  as the last child of the composition. Wide video: default `top` 720 (1080 high), check the captions.
- **Facebook Reels:** last entry of SCENES in script.py: `('cta', 'Follow', "Follow for ...")`. `ReelBase` keeps the last picture running
  and adds the Follow button by itself (`ctaTop` moves it).
- **Any finished mp4:** `python studio_agent/cta.py in.mp4 out.mp4 --kind subscribe` (or `follow`; `--at`, `--y`, `--width`).
- **info.json:** `"cta": "<the spoken line>"` or `"cta": "button only"`. `preflight.py` is NOT READY without it, or when the line repeats.
- **Desert Daily Short** (GitHub job): automatic. `"cta"` of the job in `desert_daily/jobs.json` is spoken; no `"cta"` = button only.
- **Long videos on YouTube:** also add the clickable Subscribe in Studio → Editor → End screen (the API cannot do it): give the owner the link.

**Exception:** Facebook Page 4 (Neon Pulse 2D) gets the YouTube Short as it is, Subscribe ending included (owner, 27 Dec 2026).
