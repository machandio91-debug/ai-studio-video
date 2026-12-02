#!/bin/bash
cd /home/user/savings_video
N=$(python3 -c "import json,math;t=json.load(open('timeline.json'));s=t[-1];print(math.ceil((s['start']+s['dur'])*30))")
Q=$(( (N+3)/4 )); mkdir -p seg; rm -f seg/*
for i in 0 1 2 3; do a=$((i*Q)); b=$(( (i+1)*Q )); [ $b -gt $N ] && b=$N; node render.js seg $a $b seg/p$i.mp4 > seg/log$i.txt 2>&1 & done
wait
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > seg/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i seg/list.txt -i narration.wav -i music.wav -filter_complex "[1:a]aresample=44100[v];[2:a]volume=0.5[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart Savings_Inflation_Explainer.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 Savings_Inflation_Explainer.mp4
echo FINISHED
