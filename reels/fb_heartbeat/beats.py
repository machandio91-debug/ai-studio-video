"""The heartbeats you hear: made from code, at the real speed of each heart. python reels/fb_heartbeat/beats.py -> remotion/public/fb_heartbeat/beats.mp3"""
import json, os, subprocess
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); SR = 44100
tl = {s['key']: s for s in json.load(open(f'{H}/timeline.json'))}
end = max(s['start'] + s['dur'] for s in tl.values())
out = np.zeros(int((end + 2) * SR))
def thump(f, d, g):
    t = np.arange(int(d * SR)) / SR
    return g * np.sin(2 * np.pi * (f * t + f * 0.5 * d * (1 - np.exp(-t / d * 4)) / 4)) * np.exp(-t / d * 5) * np.minimum(1, t / 0.004)
def put(at, w):
    i = int(at * SR); out[i:i + len(w)] += w[:len(out) - i]
for key, bpm, f, d, g in (('hook', 1200, 150, .04, .13), ('sec', 1200, 150, .04, .16), ('cat', 130, 95, .12, .3), ('you', 65, 72, .18, .42), ('elephant', 30, 52, .32, .6)):
    s, gap = tl[key], 60 / bpm
    for k in range(int(s['dur'] / gap) + 1):
        if k * gap < s['dur'] - .05:
            put(s['start'] + k * gap, thump(f, d, g))
            if bpm < 200: put(s['start'] + k * gap + min(.32, gap * .33), thump(f * 1.25, d * .8, g * .6))   # lub-dub
o = tl['once']; put(o['start'] + o['sents'][0]['start'] + 3.75, thump(44, .9, .95)); put(o['start'] + o['sents'][0]['start'] + 4.25, thump(54, .7, .55))
sf.write('/tmp/beats.wav', np.tanh(out), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/beats.wav', '-b:a', '192k', f'{H}/../../remotion/public/fb_heartbeat/beats.mp3'], check=True)
