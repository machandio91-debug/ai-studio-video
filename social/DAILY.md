# Daily Facebook autopost runbook

Four Facebook Pages get one photo post each per day, scheduled for **7:00 PM US Eastern**.
Audience: USA, English. Pages and Windsor.ai account ids are in `pages.json`.

| key | Page | Content |
|---|---|---|
| science | Science Wonders | Science facts (space, body, physics, myths, inventions, Earth) |
| nature | Nature & Wildlife World | Animal and wildlife facts |
| desert | Desert Crops World | Crops, fruits and farming in hot/dry climates, water-wise growing |
| rooms | Revamped Rooms | Practical interior design / home makeover tips |

## Steps (run once per day)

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
6. For each page (connector `facebook_organic`, account from `pages.json`):
   - Windsor `upload_files` with action `upload_photo` → `upload_url`.
   - `curl -s -X POST <upload_url> -F "file=@out/<date>_<page>.png;type=image/png"` → `photo_id`.
   - Windsor `execute_action` `create_photo_post` with `photo_id`, `caption` (from manifest) and
     `scheduled_publish_time` = today 7:00 PM America/New_York converted to UTC
     (`00:00Z` next day in winter/EST, `23:00Z` same day in summer/EDT).
     If that time is less than 15 minutes away, use now + 30 minutes.
7. Commit any new content file and push to `ccr-08bb17e9-dfrq1c`. Do not commit `out/`.
8. Report: the 4 post ids and their scheduled time.

Upload photos the same day they are posted: Facebook deletes unused uploaded photos after ~24 hours.
Reels are not automated yet (needs Kling AI credits).
