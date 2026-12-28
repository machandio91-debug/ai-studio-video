"""Check how loud the music is compared with the voice (house mix standard, GROWTH_STRATEGY.md section 4b).

Usage: python3 channel-plan/tools/check_mix.py narration.wav music_after_ducking.wav [--short]
  music_after_ducking.wav = the music exactly as it goes into the final mix (after volume + sidechain).
  Make it with the same ffmpeg filter as mix.sh but map the ducked music only, e.g.
  ffmpeg -i narration.wav -i music.wav -filter_complex "[0:a]aformat=channel_layouts=stereo[sc];
    [1:a]volume=V[m];[m][sc]sidechaincompress=...[md]" -map "[md]" md.wav

Prints the gap (voice minus music, in dB) while the voice is talking and the music level in pauses.
Targets: long video gap 18-22 dB under speech; Short 14-18 dB. Pauses: music 6-10 dB under the voice level.
"""
import sys
import numpy as np
import soundfile as sf


def mono(path):
    x, sr = sf.read(path, always_2d=True)
    return x.mean(axis=1), sr


def frames_db(x, sr, win=0.4):
    n = int(sr * win)
    k = len(x) // n
    r = np.sqrt((x[: k * n].reshape(k, n) ** 2).mean(axis=1) + 1e-12)
    return 20 * np.log10(r)


def main():
    v, sr = mono(sys.argv[1])
    m, sr2 = mono(sys.argv[2])
    if sr2 != sr:
        sys.exit('sample rates differ')
    short = '--short' in sys.argv
    L = min(len(v), len(m))
    vd, md = frames_db(v[:L], sr), frames_db(m[:L], sr)
    talk = vd > (vd.max() - 30)            # frames where the voice is speaking
    pause = ~talk
    voice_lvl = np.median(vd[talk])
    gap = voice_lvl - np.median(md[talk])
    pause_gap = voice_lvl - np.median(md[pause]) if pause.any() else float('nan')
    lo, hi = (14, 18) if short else (18, 22)
    ok = lo <= gap <= hi
    print(f'voice while talking: {voice_lvl:.1f} dBFS')
    print(f'music under speech: {gap:.1f} dB below voice  (target {lo}-{hi})  -> {"OK" if ok else "FIX"}')
    print(f'music in pauses:    {pause_gap:.1f} dB below voice  (target 6-10)')
    if not ok:
        change = gap - (lo + hi) / 2
        print(f'suggestion: change the music volume by {change:+.1f} dB '
              f'(volume factor x{10 ** (change / 20):.2f}) and/or the sidechain ratio')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
