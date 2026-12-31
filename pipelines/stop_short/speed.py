# Tighten pace to the BOU length (20-35 s, never over 45): narration x SPEED (pitch kept) AFTER the hook scene, timeline scaled
# to match. The hook stays at natural speed: sped up, "You weigh" was heard as "You wait" (whisper check, 23 Dec).
import json, subprocess, sys
SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 1.13
tl = json.load(open('timeline.json')); h = tl[0]['dur']
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'narration.wav', '-filter_complex',
  f'[0:a]atrim=0:{h},asetpts=N/SR/TB[a];[0:a]atrim={h},asetpts=N/SR/TB,atempo={SPEED}[b];[a][b]concat=n=2:v=0:a=1', 'narration_fast.wav'], check=True)
subprocess.run(['mv', 'narration_fast.wav', 'narration.wav'], check=True)
for sc in tl[1:]:
    sc['start'] = round(h + (sc['start'] - h) / SPEED, 3); sc['dur'] = round(sc['dur'] / SPEED, 3)
    for s in sc['sents']: s['start'] = round(s['start'] / SPEED, 3); s['end'] = round(s['end'] / SPEED, 3)
json.dump(tl, open('timeline.json', 'w'), indent=1)
print('total', round(tl[-1]['start'] + tl[-1]['dur'], 1), 's')
