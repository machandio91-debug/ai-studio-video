#!/usr/bin/env python3
"""Render one of OUR C++ scenes, in any size, on all cores.
  cpp_shot.py SCENE.cpp OUT.mp4 --engine <folder with the style's .hpp files> --frames 180 [--size 1080x1920] [--fps 30]
  cpp_shot.py SCENE.cpp OUT.png --engine <folder> --still 90 [--size 540x960]
The scene is a C++20 program: argv = width height first_frame count, and it writes raw RGB24 frames to stdout.
"""
import argparse, os, subprocess as sp, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('scene'); p.add_argument('out'); p.add_argument('--engine', required=True)
    p.add_argument('--size', default='1080x1920'); p.add_argument('--fps', type=int, default=30)
    p.add_argument('--frames', type=int); p.add_argument('--still', type=int)
    p.add_argument('--jobs', type=int, default=os.cpu_count() or 2); p.add_argument('--crf', type=int, default=17)
    a = p.parse_args()
    if (a.frames is None) == (a.still is None): p.error('give --frames or --still')
    w, h = map(int, a.size.split('x'))
    if w % 2 or h % 2: p.error('width and height must be even')
    t0 = time.time()
    with tempfile.TemporaryDirectory() as tmp:
        exe = f'{tmp}/scene'
        sp.run(['clang++', '-std=c++20', '-O3', '-ffast-math', '-I', a.engine, a.scene, '-o', exe], check=True)
        raw = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', a.size, '-framerate', str(a.fps), '-i', 'pipe:0']
        if a.still is not None:
            data = sp.check_output([exe, str(w), str(h), str(a.still), '1'])
            if len(data) != w * h * 3: sys.exit('wrong number of bytes for one frame')
            sp.run(raw + ['-frames:v', '1', a.out], input=data, check=True)
            print(a.out, f'{time.time() - t0:.0f}s'); return
        jobs = max(1, min(a.jobs, a.frames // 2 or 1))
        # Even starts, so a pose held for two frames is never cut in half. Many small parts keep all cores busy.
        cuts = sorted({2 * round(a.frames * i / (jobs * 3) / 2) for i in range(jobs * 3)} | {0}) + [a.frames]
        parts = [(s, e - s, f'{tmp}/{i:03}.mp4') for i, (s, e) in enumerate(zip(cuts, cuts[1:])) if e > s]

        def part(job):
            s, n, out = job
            r = sp.Popen([exe, str(w), str(h), str(s), str(n)], stdout=sp.PIPE)
            f = sp.run(raw + ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-threads', '1', '-preset', 'medium',
                              '-crf', str(a.crf), '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709', out], stdin=r.stdout)
            r.stdout.close()
            if r.wait() or f.returncode: raise SystemExit(f'part from frame {s} failed')
        with ThreadPoolExecutor(jobs) as ex: list(ex.map(part, parts))
        with open(f'{tmp}/list.txt', 'w') as f: f.writelines(f"file '{o}'\n" for _, _, o in parts)
        sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/list.txt', '-c', 'copy', '-movflags', '+faststart', a.out], check=True)
    n = sp.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', a.out], text=True).strip().strip(',')
    if int(n) != a.frames: sys.exit(f'{n} frames in the file, expected {a.frames}')
    print(a.out, n, 'frames', f'{time.time() - t0:.0f}s')


if __name__ == '__main__':
    main()
