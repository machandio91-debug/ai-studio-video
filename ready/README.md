# ready/

Hand-made videos waiting for upload. One folder per video: `video.mp4` (under 100 MB),
optional `thumbnail.jpg`, and `info.json` (`channel`, `title`, `description`, `tags`, `ai_disclosure`).

Upload: GitHub -> Actions -> **Upload Ready Video** -> Run workflow -> pick the branch that has the video,
type the folder name -> Run. It always uploads as **private**; you review and publish in YouTube Studio.
Keep big videos on their own branch so `main` stays small.

## Facebook Reels

Same folder, but `info.json` has `{"facebook_page": "<KEY>", "description": "...", "ai_disclosure": false}`
(`<KEY>` = the part after `FB_PAGE_ID_` in the GitHub secret). GitHub -> Actions -> **Facebook Pages** ->
action `upload`, folder name -> Run. It uploads as a **draft**; publish it yourself in Meta Business Suite.
