#!/bin/bash
# Mix the Remotion render (muted) with cloned-voice narration + code music + sfx, loudnorm -14 LUFS.
# 1) python3 tts.py  2) cp timeline.json ../../remotion/public/quicksand_short/  3) python3 audio.py
# 4) (in remotion/) npx remotion render QuicksandShort out/quicksand_short_raw.mp4 --muted --license-key=free-license [--browser-executable=...]
set -e
cd "$(dirname "$0")"
ffmpeg -loglevel error -y -i ../../remotion/out/quicksand_short_raw.mp4 -i narration.wav -i music.wav -i sfx.wav -filter_complex \
 "[1:a]aformat=channel_layouts=stereo,asplit=2[v][sc];[2:a]volume=0.62[m];[m][sc]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=350[md];[3:a]volume=0.45[s];[v][md][s]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
ls -la final.mp4
