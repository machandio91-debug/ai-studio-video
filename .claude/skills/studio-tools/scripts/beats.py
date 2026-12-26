"""Librosa: beat times + loud hits of a music file -> beats.json, so cuts can land on the beat.
Run: ~/studio-tools/venv-audio/bin/python beats.py music.mp3 [beats.json] [--fps 30]
Beat tracking is an estimate: check that beats look evenly spaced ("steady") before cutting to them."""
import argparse, json
import librosa
import numpy as np

a = argparse.ArgumentParser()
a.add_argument('music'); a.add_argument('out', nargs='?', default='beats.json'); a.add_argument('--fps', type=int, default=30)
a = a.parse_args()
y, sr = librosa.load(a.music, sr=None, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
env = librosa.onset.onset_strength(y=y, sr=sr)
hits = librosa.onset.onset_detect(onset_envelope=env, sr=sr, units='frames')
strong = [h for h in hits if env[h] >= np.percentile(env[hits], 75)] if len(hits) else []
gaps = np.diff(beats)
steady = bool(len(gaps) > 3 and np.std(gaps) < 0.06 * np.mean(gaps))
r = {'seconds': round(len(y) / sr, 2), 'bpm': round(float(np.atleast_1d(tempo)[0]), 1), 'steady': steady, 'fps': a.fps,
     'beats': [round(float(b), 3) for b in beats], 'beat_frames': [int(round(b * a.fps)) for b in beats],
     'strong_hits': [round(float(t), 3) for t in librosa.frames_to_time(strong, sr=sr)]}
json.dump(r, open(a.out, 'w'), indent=1)
print(f"{r['seconds']} s, {r['bpm']} bpm, {len(beats)} beats, steady={steady}, {len(strong)} strong hits -> {a.out}")
