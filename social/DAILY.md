# Daily Facebook package runbook (MANUAL UPLOAD MODE)

**Owner's rule (1 Dec 2026): nothing is posted automatically.** Every day, deliver the package in the
owner's setup chat (session_011WWKKwwE5LyxL2EdmPL51G) and the owner uploads it themselves:
- Science Wonders: voiced Reel MP4 (voiceover required) + caption (+ #Reels)
- Nature & Wildlife World, Desert Crops World, Revamped Rooms: 1 photo card each + caption
- Suggested posting time: 7:00 PM US Eastern (5:00 AM Pakistan next morning); Meta Business Suite can schedule it.

Daily steps: pick today's date (America/New_York) from content/ (write the next week file if missing,
following the content rules below, then commit + push) → `python3 voice.py` → `node reel.js <file> <date> <wav>`
→ `node render.js <file>` → send the Reel + 3 photos with SendUserFile and the 4 captions as text.
Do NOT use the Windsor/Orshot posting steps below unless the owner asks for automatic posting again.

---
(Reference: automatic-posting steps, currently disabled)

# Daily Facebook autopost runbook

Every day, scheduled for **7:00 PM US Eastern**:
- **Science Wonders** gets one voiced **Reel** (see *Reel steps* below).
- The other three Pages get one **photo post** each (see *Photo steps*).
Audience: USA, English. Pages and Windsor.ai account ids are in `pages.json`.

| key | Page | Content |
|---|---|---|
| science | Science Wonders | Science facts (space, body, physics, myths, inventions, Earth) |
| nature | Nature & Wildlife World | Animal and wildlife facts |
| desert | Desert Crops World | Crops, fruits and farming in hot/dry climates, water-wise growing |
| rooms | Revamped Rooms | Practical interior design / home makeover tips |

## Photo steps (Nature, Desert, Rooms; run once per day, early afternoon ET)

1. `cd social && git fetch origin ccr-08bb17e9-dfrq1c && git checkout ccr-08bb17e9-dfrq1c && git pull`
2. Today's date = the current date in America/New_York.
3. Find the file in `content/` that has an entry with `"date": "<today>"`.
   If none exists, write the next file `content/week-NN.json` with 7 days starting today,
   in exactly the same format. Rules for new content:
   - Facts must be accurate and widely accepted; no exaggerated or disputed claims.
   - Headline under ~45 characters, body 2 sentences (~25-35 words), one engagement question.
   - Never repeat a headline/topic already used in any earlier `content/*.json` file.
   - Science weekday themes: Mon space, Tue human body, Wed physics, Thu animal science,
     Fri myth buster, Sat inventions, Sun Earth.
4. `node render.js content/<file>.json` → `out/<date>_<page>.png` and `out/manifest.json` (captions).
5. Before posting, call Windsor `execute_action` `list_scheduled_posts` for each page; skip a page that
   already has a post scheduled for today's 7 PM ET slot.
6. For each page except `science` (connector `facebook_organic`, account from `pages.json`):
   - Windsor `upload_files` with action `upload_photo` → `upload_url`.
   - `curl -s -X POST <upload_url> -F "file=@out/<date>_<page>.png;type=image/png"` → `photo_id`.
   - Windsor `execute_action` `create_photo_post` with `photo_id`, `caption` (from manifest) and
     `scheduled_publish_time` = today 7:00 PM America/New_York converted to UTC
     (`00:00Z` next day in winter/EST, `23:00Z` same day in summer/EDT).
     If that time is less than 15 minutes away, use now + 30 minutes.
7. Commit any new content file and push to `ccr-08bb17e9-dfrq1c`. Do not commit `out/`.
8. Report: the 3 post ids and their scheduled time.

Upload photos the same day they are posted: Facebook deletes unused uploaded photos after ~24 hours.
## Reel steps (Science Wonders; run once per day at about 6:45 PM ET)

Reels cannot be scheduled on Facebook: they publish as soon as they are created, so this runs close to 7 PM ET.

1. Same checkout as above; find (or write) today's content the same way.
2. Voiceover (free, offline Kokoro; the environment setup script installs it to /opt/kokoro):
   `python3 voice.py content/<file>.json <today> out/<today>_voice.wav`
   If Kokoro is missing, run the environment setup commands first (pip install kokoro-onnx soundfile + model download).
   The voiceover is REQUIRED (the user's rule). If it still cannot be made, do NOT post a silent Reel:
   stop, post nothing for Science Wonders that day, and report the exact error.
3. `node reel.js content/<file>.json <today> out/<today>_voice.wav` → `out/<today>_science_reel.mp4` (1080x1920, 30fps).
4. Host it: Orshot `orshot_create_upload_url` (kind video, contentType video/mp4) → `curl -sS -f -X PUT --data-binary @out/<today>_science_reel.mp4 -H 'Content-Type: video/mp4' '<uploadUrl>'`
   → `orshot_confirm_upload` with the key → public `directUrl` on storage.orshot.com.
5. Check the Page has no Reel today already (Windsor get_data on facebook_organic posts, or skip if unsure and you already posted in this run).
6. Windsor `execute_action` `create_reel` on account `1434080956460712` with `video_url` = directUrl and
   `description` = the science caption from `out/manifest.json` (run `node render.js` to build it) plus ` #Reels`.
7. Report the Reel post id.


## Windsor.ai trial watch (owner's rule)

The Windsor.ai account is on a Trial plan. If any Windsor.ai call fails because of the plan, trial,
subscription or billing (or `get_current_user` no longer shows an active plan), stop posting and report exactly:

> Windsor.ai ka trial khatam ho gaya hai, posting ruk gayi hai. Plan le lein, phir main dobara chala doonga.

Send it as a push notification, and also with `send_message` to session `session_011WWKKwwE5LyxL2EdmPL51G`
(the owner's setup chat) if that tool is available. The owner will renew it themselves.
