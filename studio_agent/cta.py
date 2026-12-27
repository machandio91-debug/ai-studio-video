"""Put the Subscribe / Follow button on the end of a FINISHED mp4 (for videos that are not built in Remotion).

  python studio_agent/cta.py in.mp4 out.mp4 --kind subscribe            # last 3.5 s
  python studio_agent/cta.py in.mp4 out.mp4 --kind follow --at 27.8 --y 0.62 --width 0.9

In Remotion use <CtaButton> (remotion/src/components/CtaButton.tsx) instead. The spoken line is part of the script:
write it as the last sentence, so the channel's own narrator says it. Sound is copied, never changed.
"""
import argparse, json, os, subprocess, sys

ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'cta')
LINE_WORDS = 14


def probe(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration',
                        '-of', 'json', path], capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    return d['streams'][0]['width'], d['streams'][0]['height'], float(d['format']['duration'])


def command(src, dst, kind, size, at=None, y=None, width=None):
    w, h, dur = size
    at = max(0.0, dur - 3.5) if at is None else at
    if not 0 <= at < dur:
        raise SystemExit(f'--at {at} is outside the video (0 to {dur:.1f} s)')
    bw = int(w * (width or (1.0 if h > w else 0.5))) // 2 * 2
    top = int(h * (y if y is not None else (0.60 if h > w else 0.62)))
    # tpad keeps the last frame ("Subscribed") on screen until the video ends
    graph = (f'[1:v]scale={bw}:-2,tpad=stop_mode=clone:stop_duration=60,setpts=PTS-STARTPTS+{at:.3f}/TB[b];'
             f'[0:v][b]overlay=(W-w)/2:{top}:enable=\'gte(t,{at:.3f})\':shortest=0:eof_action=pass,format=yuv420p[v]')
    return ['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-c:v', 'libvpx-vp9', '-i', os.path.join(ASSETS, f'{kind}.webm'),
            '-filter_complex', graph, '-map', '[v]', '-map', '0:a?', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium',
            '-c:a', 'copy', '-t', f'{dur:.3f}', '-movflags', '+faststart', dst]


def problems(cta, earlier=()):
    """info.json "cta": the spoken line, or "button only". Empty list = OK."""
    if not cta or not str(cta).strip():
        return ['no "cta" in info.json: add the Subscribe / Follow button at the end and write the spoken line there '
                '(or "button only"). How: docs/CTA.md']
    line = ' '.join(str(cta).split())
    if line.lower() == 'button only':
        return []
    out = []
    if len(line.split()) > LINE_WORDS:
        out.append(f'cta line is {len(line.split())} words, keep it to {LINE_WORDS}')
    if line.lower() in {' '.join(str(e).split()).lower() for e in earlier}:
        out.append('the same cta line was already used on this channel / Page: write a new one for this video')
    return out


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('src'); p.add_argument('dst'); p.add_argument('--kind', choices=['subscribe', 'follow'], required=True)
    p.add_argument('--at', type=float); p.add_argument('--y', type=float); p.add_argument('--width', type=float)
    a = p.parse_args()
    if os.path.abspath(a.src) == os.path.abspath(a.dst):
        raise SystemExit('write to a new file, not over the source')
    subprocess.run(command(a.src, a.dst, a.kind, probe(a.src), a.at, a.y, a.width), check=True)
    print('saved', a.dst)


if __name__ == '__main__':
    sys.exit(main())
