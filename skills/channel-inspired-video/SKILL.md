---
name: channel-inspired-video
description: Make an original YouTube video (long-form or Short) inspired by a reference channel the user names or screenshots. Use whenever the user shares a YouTube channel link, channel screenshot or transcript and asks for "us jaisa", "isi style me", "idea lo", "aisi video banao", or wants a video, script, thumbnail or SEO package modeled on another channel. Takes only the format, genre and hook pattern from the reference, then builds its own script, characters, visuals, voice, music, captions, thumbnail and youtube_info.txt.
---

# Channel-Inspired Original Video

The user runs YouTube channels and often points at a successful channel and asks for a video "like theirs". Your job is to learn *why* that channel works and then build something that is clearly **your own**. Reply to the user in Roman Urdu (Hinglish) unless they write in another language.

## The line: what to take vs. what to build

**Take (genre-level, nobody owns it):**
- Format: video length, chapter structure, pacing, Short vs long-form.
- Broad visual genre: flat vector cartoon, doodle/stick-figure, whiteboard ink, illustrated documentary, 3D-ish isometric.
- Topic category: finance story, "what if" science, history mystery, farming process, explainer.
- Hook pattern: e.g. "surprising claim in first 5 seconds", "relatable person + number", "question the viewer can't answer".
- Packaging pattern: how much text on thumbnails, title formula shape.

**Never take (always make your own):**
- Their characters or mascot — not even renamed or slightly altered. Design a new character.
- Their exact recognizable look: same color palette + fonts + character design combo that makes viewers think it IS that channel.
- Their script, transcript, jokes, examples, quotes, sponsor segments, titles, thumbnails, logo.
- A transcript "rewritten in your own words" with the same structure and examples — this is still copying. If the user pastes a transcript, use it only to understand the topic; write a fresh script with a new structure, new examples and your own facts.

If the user insists on copying, explain briefly (copyright / impersonation / YouTube reused-content policy can hurt their channel) and offer the original version instead.

## Topic test (owner, 29 Dec 2026)

In this studio every new video passes 3 of 5 before the script: YOU, extreme, one picture, real science, proven 1M+ demand. See CLAUDE.md "Million-view strategy".

## Channel house styles (already decided)

- **@explainerwithmr:** follow `docs/EXPLAINERWITHMR_STYLE.md` and start from `pipelines/venus_video/`. Do not invent a new look for this channel.

## Workflow

1. **Study the reference** (link, screenshot, transcript, or vidIQ data if connected). Write 3–5 bullets for the user: format, genre, hook pattern, packaging pattern you will borrow.
2. **Define your own identity** for this video/channel and tell the user in one line: character design, palette (3–5 colors), font, voice.
3. **Script** — original, from scratch:
   - Hook in the first 5 seconds (curiosity gap, surprising fact, or relatable stakes).
   - Natural, conversational voice-over language; vary sentence length; no filler.
   - Never invent facts. Use only well-known, checkable facts; hedge when unsure ("around", "roughly"). **Verify every number with a quick calculation** before using it.
   - Finance: add "general education, not financial advice"; returns are never guaranteed.
   - Length guide: ~140–150 spoken words per minute at normal speed.
4. **Voice-over**: Kokoro TTS (open source, offline). Generate per sentence so you get exact timings (see `scripts/tts.py`).
5. **Visuals**: draw everything in code on an HTML canvas, rendered frame-by-frame with Playwright and piped to ffmpeg (see `references/pipeline.md`). One shot per sentence or two, timed from the TTS timeline. Characters must be original.
6. **Check before rendering the full video**: render stills at each sentence midpoint into a contact sheet and look at it. Fix overlaps, off-screen items, text colliding with captions.
7. **Render** in 4 parallel segments, concat, then mix narration + original generated music (never copyrighted music).
8. **Deliver**: final MP4, `captions_en.srt`, thumbnail PNG (1280×720, or 1080×1920 for Shorts), and `youtube_info.txt` (3 title options, description with chapters, 3–5 hashtags at the end, tags line). Send files with SendUserFile.
9. **Be honest in the final message**: real length vs requested, what you checked (frames, audio level), what you did not (full watch-through), and any numbers the user should verify.

## Limits to tell the user when relevant
- Realistic, real-footage-style clips need a video model (Kling credits, or the Colab notebook with LTX-Video / Wan 2.1). Without them, deliver animation.
- No YouTube upload unless an upload connector (Upload-Post, Metricool, vidIQ) is connected; then still ask before publishing.
- If realistic AI footage is used, remind them to tick YouTube's "Altered or synthetic content".
