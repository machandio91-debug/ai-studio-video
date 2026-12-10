"""timeline.json -> subtitles_en.srt + chapters.txt (titles from script.py SCENES). Usage: python make_subs.py <pipeline_dir>"""
import json, sys, os, importlib.util
d = sys.argv[1]; tl = json.load(open(os.path.join(d, 'timeline.json')))
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000)
out, n = [], 0
for sc in tl:
    for s in sc['sents']:
        n += 1; out.append(f"{n}\n{f(sc['start'] + s['start'])} --> {f(sc['start'] + s['end'])}\n{s['text']}\n")
open(os.path.join(d, 'subtitles_en.srt'), 'w').write('\n'.join(out))
ch = [f"{int(sc['start'] // 60)}:{int(sc['start'] % 60):02d} {sc['title']}" for sc in tl]
ch[0] = '0:00' + ch[0][4:]
open(os.path.join(d, 'chapters.txt'), 'w').write('\n'.join(ch)); print('\n'.join(ch))
