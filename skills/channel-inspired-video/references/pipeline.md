# Render pipeline (tested)

Folder layout per video:
```
script.py      # SCENES = [(key, chapter_title, narration_text), ...]
tts.py         # Kokoro per-sentence TTS -> narration.wav + timeline.json
lib.js         # drawing helpers (shapes, text, characters)
scenes.js      # SC = { key(u, S) {...} }  u = seconds into scene, S(i) = start of sentence i
main.js        # frame(t): picks scene, draws it, captions, chapter pill, fades
page.html      # loads fonts (@font-face) + the three JS files + <canvas id="c">
render.js      # Playwright: `node render.js still t1,t2 dir`  or  `node render.js seg f0 f1 out.mp4`
```

Key techniques
- Shots: `shots(u, [[t0, fn], ...])` crossfades between shots; optional slow zoom (Ken Burns) for life.
- Pop/fade helpers: `fade(l, start, dur)`, `pop(l, start)` with ease-out-back.
- Ink/whiteboard style: store each drawing as polylines with slight jitter; draw partial length by progress p; draw a pen at the tip; reveal text with a left-to-right clip.
- Captions: split each sentence's time across its words by character length; show one bold word at y≈1010 (16:9) — keep other labels away from that band.
- Fonts: download from github.com/google/fonts raw (e.g. PatrickHand, Montserrat, Lilita One, Luckiest Guy, Gelasio). Wait for `document.fonts.load(...)` before drawing.
- Render speed: ~0.03–0.3 s per frame; split into 4 segments run in parallel. If one segment is much slower, kill its node process (ffmpeg finalizes the file on stdin EOF), count its frames with ffprobe `-count_packets`, and render the remainder in extra segments.
- Merge:
  `ffmpeg -f concat -safe 0 -i seg/list.txt -i narration.wav -i music.wav -filter_complex "[1:a]aresample=44100[v];[2:a]volume=0.5[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart final.mp4`
- Music: synthesize an original pad/arpeggio with numpy (chord progression + soft delay), volume ~0.16 peak, fades in/out.
- Verify: ffprobe duration, `volumedetect` max_volume (aim -0.5 to -1 dB), and a few extracted frames.
