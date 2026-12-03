cd /home/user/money_video
until [ "$(pgrep -fc 'render.js seg')" = "0" ]; do sleep 5; done
grep -h ERRORS seg/log*.txt
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > seg/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i seg/list.txt -i narration.wav -i music.wav -filter_complex "[1:a]aresample=44100[v];[2:a]volume=0.5[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart Money_Story_Final.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 Money_Story_Final.mp4
ffmpeg -i Money_Story_Final.mp4 -af volumedetect -vn -f null - 2>&1 | grep -E "mean_volume|max_volume"
for t in 20 80 150 200; do ffmpeg -loglevel error -y -ss $t -i Money_Story_Final.mp4 -frames:v 1 -vf scale=480:-1 chk_$t.jpg; done
python3 -c "
from PIL import Image
s=Image.new('RGB',(960,540))
[s.paste(Image.open(f'chk_{t}.jpg'),((i%2)*480,(i//2)*270)) for i,t in enumerate([20,80,150,200])]
s.save('chk.jpg')"
echo FINISHED
