#!/bin/bash
# 1) python3 tts.py  2) cp timeline.json ../../remotion/public/beach_long/  3) python3 audio.py
# 4) (in remotion/) npx remotion render Beach out/beach_long_raw.mp4 --muted --license-key=free-license [--browser-executable=...]
set -e
cd "$(dirname "$0")"
R=../../remotion/out
ffmpeg -loglevel error -y -i narration.wav -i music.wav -i sfx.wav -filter_complex \
 "[0:a]aformat=channel_layouts=stereo,asplit=2[v][sc];[1:a]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[md];[v][md][2:a]amix=inputs=3:normalize=0,loudnorm=I=-13:TP=-2.2:LRA=11" -ar 48000 mix.wav
[ "$1" = audio ] && exit 0
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $R/beach_long_raw.mp4); BR=$(python3 -c "print(int(min(2500, 92*8192/$D-165)))")
ffmpeg -loglevel error -y -i $R/beach_long_raw.mp4 -c:v libx264 -preset medium -b:v ${BR}k -pass 1 -pix_fmt yuv420p -an -f mp4 /dev/null
ffmpeg -loglevel error -y -i $R/beach_long_raw.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -b:v ${BR}k -pass 2 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart final.mp4
rm -f ffmpeg2pass-0.log*; ls -la final.mp4
