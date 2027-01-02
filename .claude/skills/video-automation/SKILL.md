---
name: video-automation
description: One video pipeline for all our outlets, @explainerwithmr (science Shorts + weekly Long), @ScaleScopeShort ("X vs Y: who wins?" Shorts), @NeonPulse2D (health & fitness neon Shorts) and the 3 Facebook Pages (Science Wonders, Nature & Wildlife World, Desert Crops World Reels). Use whenever someone asks to make, automate, schedule or upload a video, Short, Long or Reel for any of these ("video bana do", "aaj ki video", "reel bana do", "automation", "schedule kar do"), or when a daily scheduled task fires for one of them. Routes to the right channel playbook and runs the 8 steps (idea from vidIQ winners, script + fact check, owner's voice, Remotion visuals, stills check, packaging, private/scheduled upload, log) with the human checkpoints and stop rules.
---

# Video automation (all channels and Pages)

Automate the making, keep the judgement. Every run makes **one** video with care, then stops and reports.
Reply to the owner in short Roman Urdu with exact steps (they use a phone). The rules in `CLAUDE.md` always win over this file.

> **YouTube folders:** run `python studio_agent/variety.py <channel>` before the script, and put `"variety": {"structure", "ending", "look", "music"}` in `info.json` (rules: CLAUDE.md, "No look-alike videos").

## 0. Pick the target, read its playbook

| Target | Format | Voice (`narrator.speak(CHANNEL, ...)`) | Playbook (read it, it overrides this file) | Template | Upload |
|---|---|---|---|---|---|
| **@explainerwithmr Short** | 20-35 s (never >45), "YOU + your body" ladder | owner's clone, American (`explainerwithmr`) | `channel-plan/DAILY_SOP.md` (Step 0-9), `channel-plan/HOOK_SYSTEM.md` | `pipelines/cliff_short/` | `ready/<f>` + `upload-ready.yml`, next day 3 PM PKT (`T10:00:00Z`) |
| **@explainerwithmr Long** | 8-12 min first-person journey, max 1 a week | same | same SOP | `pipelines/air_long/` | Friday 10 PM PKT (`T17:00:00Z`), 7 days after the last Long |
| **@ScaleScopeShort** | ~30 s "X vs Y: who wins?" scale battle | Kokoro `bm_george` (`scalescope`) | `docs/DAILY_ROADMAP.md` §2 ScaleScope, `research/scalescope.md` | Remotion, `remotion/src/videos/` | `ready/<f>` + `upload-ready.yml`, 10 PM PKT, max 1 a day |
| **@NeonPulse2D** | 18-25 s health/fitness Short Mon-Sat, 4-6 min long on Sunday, black + neon line art | Kokoro `af_bella` (`neonpulse2d`) | `channel-plan/neonpulse2d/PLAYBOOK.md` | Remotion, `remotion/src/videos/neon/` | `ready/neonpulse2d_<f>` + `upload-ready.yml`, 11 PM PKT (`T18:00:00Z`) |
| **FB Page 1/2/3** | per `reels/PLAYBOOK.md` (18-25 s / 20-27 s / 45-75 s) | owner's clone, American (`fb1`..`fb3`, via `reels/tts.py`) | `reels/README.md` + `reels/PLAYBOOK.md` | `remotion/src/videos/fb/ReelBase.tsx` | `facebook.yml` upload, 7 PM PKT (`T14:00:00Z`), branch `fb-reels-videos` |

Who makes what (no doubles): the chat that owns a daily scheduled task makes that outlet's daily video
("explainerwithmr daily Short", "WEEKLY LONG", "Daily Facebook Reels"). Any other chat first checks `ready/*/info.json`
(`publish_at`) and the outlet's log (`research/<channel>.md`, `reels/LOG.md`) so a day is never filled twice.

## 1. The 8 steps (who decides what)

| # | Step | Automated by Claude | Human check |
|---|---|---|---|
| 1 | **Idea** | `vidiq_balance` → `vidiq_outliers` / `vidiq_trending_videos` in OUR niche, 1M+ views (Pages: their reference channel in PLAYBOOK). Topic must be new for this outlet (last 14 days of the log + `research/stats/<channel>.md`). Must pass the **3-of-5 million-view test** (CLAUDE.md "Million-view strategy"); put `"strategy": {"passes": [...], "proof": "<link>"}` in `info.json` (preflight checks it); log `Strategy: x/5`. | Owner's standing yes (21 Dec 2026): no topic OK needed. Ask only if it can't be undone or breaks a hard rule. |
| 2 | **Script** | Fresh words in the winner's structure, length and pacing. Search every number; hedge ("about"); list sources. **Hook first, every outlet: `docs/HOOKS.md`** (10 first lines, pick by the first picture, `"hook"` in `info.json`, `hook_score.py` ≥ 9/10). **Then the story: `docs/STORY.md`** (stakes, turns with "but" / "so", nothing that starts again at second 4 to 9, `"story"` in `info.json`). Explainer also: hook workshop, `hook_check.py` ≥ 9/10. | Never copy the reference's lines, title, characters or look. |
| 3 | **Voice** | `narrator.speak` (never hard-code a voice). Read every `WARNING: best take only`, then transcribe with faster-whisper and fix wrong words (years/numbers as words, no 1-2 word lines). | Clone can't be set up → STOP and tell the owner. Never plain Kokoro on a clone outlet. |
| 4 | **Visuals** | Remotion only, original flat vector, new scenes for this topic (vary layout, colors, motion so videos don't look templated). `npx tsc --noEmit -p .` | No AI presenters / faces. No reference clips or mascots. |
| 5 | **Check** | Render 5-8 stills, LOOK at them (overlaps, cut text, wrong numbers), fix, render mp4, check loudness (`ffmpeg volumedetect`, explainer `check_mix.py`). Then watch the finished mp4 + cover once and answer the **SHIP / FIX / KILL gate** in `info.json` `"gate"` (`studio_agent/ship_gate.py`). | Not good enough → don't upload; skip today and say why. |
| 6 | **Packaging** | Title by hand for a viewer → `python studio_agent/content_rules.py "<title>" <channel> [--long]` must say OK. Description: 2 lines about THIS video, sources, AI note, ≤3 hashtags. YouTube: `"search"`, `"playlist"`, `"timeline"` in `info.json` (`studio_agent/seo.py`; commit the `subtitles_en.srt` that preflight writes). Thumbnail/cover 2-3 words. | No emoji, `#` or clickbait in titles. |
| 7 | **Upload** | `python .claude/skills/video-automation/scripts/preflight.py ready/<f>` → push → workflow dry run → real run → confirm "private"/"SCHEDULED" in the log. | Private + scheduled; owner can still change it. Clone voice = `"ai_disclosure": true` + tell owner to check "Altered or synthetic" (YouTube) / "AI info" (Facebook). |
| 8 | **Log + report** | One row in the outlet's log (date, topic, reference + idea type, voice style, video id). Commit + push. Send the mp4 with SendUserFile. | Owner watches and tells what to change. |

**Subscribe / Follow (owner, 27 Dec 2026):** every new video ends with the Subscribe (YouTube) or Follow (Facebook) button and, when it fits,
one short spoken line in our own style, new for each video. Step 2 writes the line, step 4 adds the button, step 6 puts `"cta"` in info.json. Rules: `docs/CTA.md`.

## 2. Stop rules (never break)
- vidIQ error or < 50 credits on the explainer gate → upload nothing, tell the owner.
- A fact that can't be verified → cut it or skip the video.
- Max 2 uploads a day per channel; never a Short and a Long on the same topic within 14 days; never batch several videos on one template.
- Never commit the voice recording, `~/.cache/voice_clone/` or any embedding (public repo). Never put keys in chat or code.
- Never delete anything on YouTube or Facebook without the owner's explicit OK.
- Growth rule: keep the cadence in the playbooks; add more only when the stats files show viewers watch most of each video.

## 3. Shared commands
```bash
python studio_agent/content_rules.py "<title>" <channel> [--long]          # title gate
python reels/tts.py reels/<f>                                                # FB voice → narration.wav + timeline.json
python night_studio/make_music.py <out.mp3> --seconds N --style upbeat|lofi|ambient|tension
cd remotion && npx remotion still src/index.ts <Id> out.png --frame=N --scale=0.4 --license-key=free-license \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
python .claude/skills/video-automation/scripts/preflight.py ready/<f>       # last check before any upload
gh api -X POST repos/machandio91-debug/ai-studio-video/actions/workflows/<upload-ready.yml|facebook.yml>/dispatches -f ref=<branch> ...
```

## 4. Report to the owner (short Roman Urdu)
Topic, outlet, publish time (PKT), which winner's formula it followed, what the owner must tick (AI label), and the file.
If something was skipped, say what and why in one line.
