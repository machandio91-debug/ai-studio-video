# reels/

Short vertical Reels for the 3 Facebook Pages, built in Remotion (`remotion/src/videos/fb/`).

| Page | Key | Narrator voice (Kokoro) |
|---|---|---|
| Science Wonders | 1 | `am_fenrir` |
| Nature & Wildlife World | 2 | `bf_emma` |
| Desert Crops World | 3 | `af_heart` (same brand as the Desert YouTube channel) |

One folder per Reel: `script.py` (VOICE + SCENES, sources in the first line), then
`python reels/tts.py reels/<name>` -> `timeline.json` + `narration.wav`, and
`python night_studio/make_music.py reels/<name>/music.mp3 --seconds <len> --style <style>`.
Copy them to `remotion/public/<name>/` (narration as mp3), render stills, check them, render the mp4,
then upload through `ready/<name>/` + **Facebook Pages** workflow (`publish_at` schedules it, otherwise a draft).
