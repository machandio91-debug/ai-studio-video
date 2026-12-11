# Cyber safety channel: start-up (read this first in a new chat)

Plan: `docs/CYBER_CHANNEL_PLAN.md`. Config key: **`cybersafe`** in `studio_agent/channels.json`
(it is `enabled: false` with an empty `handle` until setup is done, so nothing can upload to a wrong channel).
Topics: `studio_agent/queue/cybersafe.txt` (30, one per line). Brand: `pipelines/cyber_brand/` (Shieldy logo + banner).
Cadence the user chose: **1 long video every day** (upload_days 0-6), private, the user reviews.

## What Claude does in the new chat, in this order (beginner steps, one at a time, check with screenshots)
1. Ask the channel **name + @handle** the user created. Then make the logo and banner with that name (`pipelines/cyber_brand/make_brand.js`)
   and send both files. Guide the user through uploading them: Studio → Customization → Branding.
2. Guide the basic info (description and keywords from the plan, section 2), upload defaults (Private, Science & Technology), and the 4 playlists.
3. **Refresh token for the new channel:** follow `studio_agent/README.md` step 4B (OAuth Playground, same Client ID/secret as before).
   At the Google screen the user picks the NEW channel.
   - The user saves the token as a GitHub secret **`YT_REFRESH_TOKEN_CYBERSAFE`**.
   - Never ask for the token in chat, and tell the user not to screenshot it.
4. Fill in `handle` in channels.json, set `enabled: true`, then push and open a PR for the user to merge.
5. Make `pipelines/cyber_video/` from `pipelines/venus_video/`: Shieldy mascot (`shieldy.js`) instead of the diver, phone/laptop scenes,
   red-flag icons, the green checklist, the story formula from the plan (section 4), and Kokoro voice `am_adam`.
6. Build video 1 ("How AI Voice Scams Fake Your Family's Voice..."). The order is:
   - verify the facts from official sources (FTC, FBI IC3, CISA)
   - render stills and check them
   - render the full video, then upload it **private** via `ready/` + *Upload Ready Video*
   Package it with `skills/youtube-video-packager`.
7. After that, the daily agent (`studio-agent.yml`) also covers `cybersafe` every day. Its first run is a manual dry run: Actions → Studio Agent → channel `cybersafe` → dry run.

## Rules
- Defensive awareness only, never hacking how-tos.
- Facts must have sources.
- Dramatized scenes are labeled as examples.
- No fake brand logos.
