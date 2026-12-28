# Remotion videos (React)

[Remotion](https://www.remotion.dev) is a framework for making videos with React. Its **Free License** covers individuals and teams of up to 3 people,
and **commercial use (monetized channels) is allowed**. Renders pass `--license-key=free-license`.
Do not resell Remotion itself (for example, a paid Capafy skill that is "Remotion as a service" would need a check of the license first).

The official Remotion agent skills are installed in `../.claude/skills/remotion-*`, so every Claude Code chat in this repo loads them.

## Commands (run inside `remotion/`)
```bash
npm install
npx remotion compositions                      # list videos
npm run still -- CyberDemo out/f.png --frame=240
npm run render -- CyberDemo out/demo.mp4       # full mp4 with audio
npx remotion studio                            # live preview in a browser
```
Remotion downloads its own browser from remotion.media. In the Claude cloud sandbox that host is blocked, so there you add
`--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
On GitHub Actions no flag is needed (workflow **Remotion Render**).

## How a video is made
1. Write `script.py` and run `tts.py` (same as `pipelines/venus_video/`; set `CHANNEL=<channel key>`: it calls `narrator.speak`, so explainerwithmr gets the owner's cloned voice and other channels their own Kokoro voice). This gives `timeline.json` + `narration.wav`.
2. Copy them to `public/<name>/` (`ffmpeg -i narration.wav -b:a 128k public/<name>/narration.mp3`).
3. Add `src/videos/<Name>.tsx`: one React component per scene key. Use sentence times through `s(i)`.
   Use `<Captions>` and the mascots in `src/components/`.
4. Register it in `src/Root.tsx` (`calculateMetadata` reads the length from the timeline).
5. Render stills to check, then the full mp4. Upload private through `ready/<name>/` + *Upload Ready Video*.

Files:
- `src/timeline.ts`: Kokoro timeline types + word timing
- `src/components/Captions.tsx`: word-by-word captions
- `src/components/Shieldy.tsx`: the cyber channel mascot
- `src/videos/CyberDemo.tsx`: example (phone-call hook + red-flag checklist)
