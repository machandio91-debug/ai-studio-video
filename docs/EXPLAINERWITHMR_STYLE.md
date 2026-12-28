# @explainerwithmr house style (use this for EVERY video for this channel)

When the user says "video bana do / video chahiye" for **@explainerwithmr** (science, space, "what if"),
in any chat, build it in this style. Build new videos in **Remotion** (`remotion/`, see its README) in this look; `pipelines/venus_video/` is the visual reference (diver, HUD, scenes) to port.

Inspiration = only the **genre** of big science-animation channels (the user shared screenshots of one).
Never copy their birds, characters, logo, script, music or exact look.

## Look (our own)
- Flat vector, drawn in code on canvas (no stock, no AI images). 1920x1080, 30 fps.
- Dark navy / purple space backgrounds, with **one glowing focus object** per shot (planet, cell, star, bomb ...).
- Bright saturated accents: yellow/orange for heat and danger, cyan/green for safe and life, red for warnings.
- Our mascot: the **heat-suit diver in a glass bubble** (`diver()` in `scenes.js`). Keep it, it is ours.
- Big word-by-word captions at the bottom, key words in yellow. Nothing else below y=900.
- Shot change every 3-6 s (cut / crossfade / wipe) with a slow camera push.
- Numbers on screen: dials, bars, a thermometer, and a HUD meter if the video is a journey.

## Story format: "What If / Journey Down"
1. **Hook (~45 s):** "Imagine you ..." + a surprising contrast + a promise: "what is solid science, and what is still a mystery".
2. **5-6 chapters**, one place or layer each (40-60 s). Compare every big number to something familiar (oven, ocean depth, a movie).
3. **Open question:** "Version 1 vs Version 2" split screen, with the real studies and their years.
4. **Ending:** why it matters to us + "which X should we try next? comment" + subscribe.
- Length: 7-9 min (~140 words per min). Voice: **the owner's own cloned voice** since 21 Dec 2026 (`studio_agent/narrator.py`, see CLAUDE.md "Owner's voice"); never Kokoro for this channel. Music + SFX made by code (`audio.py`).

## Thumbnail
- Dark space background, one big glowing object, our diver, a **red arrow** pointing at the danger.
- **2-3 huge white capital words** at the top (e.g. FALL INTO VENUS) + one orange pill with a number (465 °C BELOW).

## Facts & upload
- Check every number. Hedge ("about", "around"). Mark mysteries as mysteries. Put sources in the description.
- Upload: put the video in `ready/<name>/` on its own branch (`video.mp4` under 100 MB, `info.json`, `thumbnail.jpg`) → Actions →
  **Upload Ready Video**. It always uploads as **private**. AI disclosure is off for code animation. Turn it on if realistic AI clips are used.
- Ask the user for the topic before making a video. Never start a video without their go-ahead.

## YouTube algorithm checklist (do this for EVERY video, without being asked)
The goal is high click-through rate (CTR) and long watch time. Packaging and retention matter more than tags.
- **Topic:** pick one that people already search for or click on (check vidIQ keyword / outliers if credits allow). Use the channel keywords:
  science, universe, space, black hole, planets, what if, life, evolution, biology, virus, climate, history.
- **Title:** under 60 characters, main keyword near the start, curiosity + clear promise ("What If You Fell Into Venus?"). No clickbait the video doesn't deliver.
- **Thumbnail:** 2-3 words only, and they must NOT repeat the title. One focus object, high contrast, readable on a phone.
- **First 30 s:** the hook pays off the title right away. No long intro and no "welcome back".
- **Retention:** a new question or reveal every 30-60 s, a shot change every 3-6 s, and a hint at what comes next ("but the strangest part is below the clouds").
- **Description:**
  - The first 2 lines hold the main keyword and the promise.
  - Then chapters (0:00 ...), sources, and 3 hashtags at most.
- **Tags:** 8-15, and only ones that match THIS video (main keyword, variations, related terms). Never the full channel keyword list on every video: that is misleading and against the spam policy.
- **After upload (tell the user):**
  - End screen pointing to a related video.
  - A pinned comment with a question.
  - Add the video to a playlist.
  - Custom thumbnail (the channel must be phone-verified).
- **Shorts:** a 30-50 s vertical cut of the best moment, linking to the full video.
- Uploads stay **private**. The user reviews and publishes, at a regular time, 2 per week.
