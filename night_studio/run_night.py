#!/usr/bin/env python3
"""
Night Studio: topics.txt -> scripts (free LLM) -> voice -> AI clips -> finished videos. Resumable.

topics.txt format (one per line):   Topic text | minutes | 16:9 or 9:16
  Why your savings lose value | 6 | 16:9
  The bronze jar that felt an earthquake | 1 | 9:16

  python run_night.py topics.txt --out /content/drive/MyDrive/AI_Videos --engine ltx
Phase 1 writes ALL scripts with Ollama, then stops Ollama to free the GPU.
Phase 2 makes each video with pipeline.py. Re-running skips finished work.
"""
import argparse, hashlib, json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import script_writer as sw

def log(*a): print(time.strftime('[%H:%M:%S]'), *a, flush=True)

def read_topics(path):
    items = []
    for line in open(path, encoding='utf-8'):
        line = line.strip()
        if not line or line.startswith('#'): continue
        parts = [x.strip() for x in line.split('|')]
        items.append({'topic': parts[0], 'minutes': float(parts[1]) if len(parts) > 1 and parts[1] else 5,
                      'aspect': parts[2] if len(parts) > 2 and parts[2] in ('16:9', '9:16') else '16:9'})
    return items

def write_info(p, final_mp4, out_dir):
    tl_path = os.path.join(out_dir, sw.slug(p['title']) + '_work', 'timeline.json')
    ch = []
    if os.path.exists(tl_path):
        for sc in json.load(open(tl_path)):
            s = int(sc['start']); ch.append(f"{s // 60}:{s % 60:02} {sc['title'] or 'Part'}")
    txt = ["TITLE OPTIONS"] + [f"{i + 1}. {t}" for i, t in enumerate(p.get('youtube_title_options') or [p['title']])]
    txt += ["", "DESCRIPTION", p.get('description', ''), "", "CHAPTERS"] + ch
    txt += ["", "HASHTAGS (paste at the very end of the description)", ' '.join(p.get('hashtags', [])[:5])]
    src = final_mp4[:-4] + '_sources.txt'
    if os.path.exists(src):
        txt += ["", "FOOTAGE CREDITS (optional, nice to add)"] + open(src).read().splitlines()[1:]
    txt += ["", "BEFORE UPLOADING: watch it fully and check every fact and number.",
            "If any clip is realistic AI footage, tick YouTube's 'Altered or synthetic content' = Yes."]
    open(final_mp4[:-4] + '_youtube_info.txt', 'w').write('\n'.join(txt))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('topics'); ap.add_argument('--out', default='output')
    ap.add_argument('--engine', default='hybrid', help='anim2d | stock | hybrid | ltx | wan | dummy')
    ap.add_argument('--model', default='qwen2.5:7b'); ap.add_argument('--voice', default='am_michael')
    ap.add_argument('--models_dir', default=os.path.expanduser('~/.cache/kokoro'))
    ap.add_argument('--skip_llm_stop', action='store_true')
    ap.add_argument('--llm', default=os.environ.get('LLM_BACKEND', 'ollama'), help='ollama | github (GitHub Models, needs GITHUB_TOKEN) | omniroute (needs OMNIROUTE_BASE_URL)')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); pdir = os.path.join(a.out, 'projects'); os.makedirs(pdir, exist_ok=True)
    topics = read_topics(a.topics)
    log(f'{len(topics)} topics')
    # ---- phase 1: scripts
    projects = []
    for i, t in enumerate(topics):
        key = hashlib.sha1(f"{t['topic'].strip().lower()}|{t['minutes']}|{t['aspect']}".encode()).hexdigest()[:10]
        marker = os.path.join(pdir, f'{sw.slug(t["topic"])[:40]}_{key}.json')   # same topic text = same script; new topic = new script
        if os.path.exists(marker):
            projects.append(marker); log(f'script {i + 1}: cached'); continue
        log(f'script {i + 1}/{len(topics)}: {t["topic"]}')
        try:
            p = sw.write_project(t['topic'], t['minutes'], a.model, 'photorealistic documentary footage, natural lighting, highly detailed, smooth camera motion',
                                 a.engine, a.voice, t['aspect'], backend=a.llm)
        except Exception as e:
            log('  FAILED:', e); continue
        # keep every video's file name unique, also against videos from earlier nights
        used = {sw.slug(json.load(open(os.path.join(pdir, f)))['title']) for f in os.listdir(pdir) if f.endswith('.json')}
        if sw.slug(p['title']) in used or os.path.exists(os.path.join(a.out, sw.slug(p['title']) + '.mp4')):
            p['title'] = f"{p['title']} {key[:4]}"
        json.dump(p, open(marker, 'w'), indent=2, ensure_ascii=False); projects.append(marker)
    if not a.skip_llm_stop:
        subprocess.run(['pkill', '-f', 'ollama'], check=False); log('LLM stopped (GPU memory freed)')
    # ---- phase 2: videos
    pipe = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pipeline.py')
    for i, path in enumerate(projects):
        p = json.load(open(path)); final = os.path.join(a.out, sw.slug(p['title']) + '.mp4')
        if os.path.exists(final):
            log(f'video {i + 1}: already done'); continue
        log(f'video {i + 1}/{len(projects)}: {p["title"]}')
        r = subprocess.run([sys.executable, pipe, path, '--out', a.out, '--engine', a.engine, '--models', a.models_dir])
        if r.returncode != 0 or not os.path.exists(final):
            log('  FAILED, moving to next topic'); continue
        write_info(p, final, a.out); log('  done:', final)
    log('NIGHT RUN FINISHED')

if __name__ == '__main__':
    main()
