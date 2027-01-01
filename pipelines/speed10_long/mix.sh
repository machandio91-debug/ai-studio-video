#!/bin/bash
# Mix the Remotion render (muted) with cloned-voice narration + code music + sfx, then a 2-pass encode under 100 MB.
# 1) python3 tts.py  2) cp timeline.json ../../remotion/public/speed10_long/  3) python3 audio.py
# 4) (in remotion/) npx remotion render Speed10 out/speed10_long_raw.mp4 --muted --license-key=free-license [--browser-executable=...]
set -e
cd "$(dirname "$0")"
R=../../remotion/out
ffmpeg -loglevel error -y -i narration.wav -i music.wav -i sfx.wav -filter_complex \
 "[0:a]aformat=channel_layouts=stereo,asplit=2[v][sc];[1:a]volume=0.45[m];[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[md];[v][md][2:a]amix=inputs=3:normalize=0,loudnorm=I=-13:TP=-2.2:LRA=11" -ar 48000 mix.wav
V="[0:v]null[o]"; IN="-i $R/speed10_long_raw.mp4"
if [ -f $R/speed10_m9.mp4 ]; then IN="$IN -i $R/speed10_m9.mp4"; V="[0:v]trim=end_frame=15881,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=18118,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0[o]"; fi   # minute 9 re-rendered (speedometer fix)
ffmpeg -loglevel error -y $IN -filter_complex "$V" -map "[o]" -c:v libx264 -preset medium -b:v 870k -pass 1 -pix_fmt yuv420p -an -f mp4 /dev/null
ffmpeg -loglevel error -y $IN -i mix.wav -filter_complex "$V" -map "[o]" -map $( [ -f $R/speed10_m9.mp4 ] && echo 2 || echo 1 ):a -c:v libx264 -preset medium -b:v 870k -pass 2 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart final.mp4
rm -f ffmpeg2pass-0.log*; ls -la final.mp4
