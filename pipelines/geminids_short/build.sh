#!/bin/bash
set -e
cd "$(dirname "$0")"
python3 audio.py
N=$(python3 -c "import json;tl=json.load(open('timeline.json'));print(int((tl[-1]['start']+tl[-1]['dur'])*30)+1)")
Q=$(( (N+3)/4 ))
for i in 0 1 2 3; do node render.js seg $((i*Q)) $(( (i+1)*Q < N ? (i+1)*Q : N )) seg$i.mp4 > seg$i.log 2>&1 & done
wait
grep -h ERRORS seg*.log || true
printf "file 'seg0.mp4'\nfile 'seg1.mp4'\nfile 'seg2.mp4'\nfile 'seg3.mp4'\n" > segs.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i segs.txt -c copy video_raw.mp4
ffmpeg -loglevel error -y -i video_raw.mp4 -i narration.wav -i music.wav -i sfx.wav -filter_complex \
 "[1:a]aformat=channel_layouts=stereo,asplit=2[v][sc];[2:a]volume=0.55[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];[v][md][3:a]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart final.mp4
ls -la final.mp4
