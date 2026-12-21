# reels/

Short vertical Reels for the 3 Facebook Pages, built in Remotion (`remotion/src/videos/fb/`).

**Narrator (owner, 21 Dec 2026): all 3 Pages use the OWNER'S OWN cloned voice** (`"voice_clone": "mr"` in
`studio_agent/facebook_pages.json`, made by `studio_agent/narrator.py`). One-time setup per chat (~5 min): Google Drive
connector `download_file_content` id `1ohy_qzIQjRj_PsjQX8250zlo-GHrdeGH` ("clone k liye.mp3") to the scratchpad, then
`python studio_agent/narrator.py setup <file.mp3>`. If it can't be set up: STOP and tell the owner, never fall back to Kokoro.
Never commit or upload the recording or `~/.cache/voice_clone/` (public repo).
Delivery style per Reel: `STYLE = 'hook' | 'calm' | 'suspense'` in script.py (default hook).
Read every "WARNING: best take only" line and listen to it before upload.

| Page | Key | Narrator |
|---|---|---|
| Science Wonders | 1 | owner's cloned voice (old Reels: Kokoro `am_fenrir`) |
| Nature & Wildlife World | 2 | owner's cloned voice (old Reels: Kokoro `bf_emma`) |
| Desert Crops World | 3 | owner's cloned voice (old Reels: Kokoro `af_heart`) |

One folder per Reel: `script.py` (`PAGE = '1'|'2'|'3'`, optional `STYLE`, SCENES, sources in the first line), then
`python reels/tts.py reels/<name>` -> `timeline.json` + `narration.wav`, and
`python night_studio/make_music.py reels/<name>/music.mp3 --seconds <len> --style <style>`.
Copy them to `remotion/public/<name>/` (narration as mp3), render stills, check them, render the mp4,
then upload through `ready/<name>/` + **Facebook Pages** workflow (`publish_at` schedules it, otherwise a draft).

## Hooks from vidIQ, the rest is Facebook's own (owner, 21 Dec 2026)
vidIQ is used **only for the hook idea**: ~1 cheap look per Page (outliers in that Page's niche), take only the
hook *pattern* (surprising number, "you were told X but...", a question, before/after...), never their words,
topic, visuals or script. Topic, script, visuals, music and pacing are our own work for the Facebook audience
(no YouTube title/thumbnail or roadmap steps). Write the hook pattern in the `LOG.md` row.
