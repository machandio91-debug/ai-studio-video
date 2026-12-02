#!/usr/bin/env python3
"""
Copy the current source files into the Kaggle and Colab notebooks (their %%writefile cells),
add cells for new files, and add the "Animate my photos" section. Run after changing any file:

  python night_studio/sync_notebooks.py
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ['pipeline.py', 'script_writer.py', 'run_night.py', 'stock.py', 'animate_images.py', 'make_music.py',
         'anim2d/anim2d.py', 'anim2d/anim.html', 'anim2d/icons.py']
NOTEBOOKS = {'Night_Studio_Kaggle.ipynb': '/kaggle/working', 'Night_Studio_Colab.ipynb': '/content'}
PHOTO_MARK = '#@title 🖼️ Animate my photos'


def code(src):
    return {'cell_type': 'code', 'metadata': {}, 'execution_count': None, 'outputs': [], 'source': src.splitlines(True)}


def md(src):
    return {'cell_type': 'markdown', 'metadata': {}, 'source': src.splitlines(True)}


def photo_cells(base):
    return [
        md(PHOTO_MD + "\n"
           "**Do tareeqe:**\n"
           "- **Project se (aasaan):** `PROJECT` mein GitHub repo ke `projects/` folder ka naam likhein (misal `candle_diy`). "
           "Tasveerein, prompts, labels aur music wahin se aa jayenge. Kaggle Secret `GITHUB_TOKEN` mein repo ki *Contents: read* ijazat honi chahiye.\n"
           "- **Apni tasveerein:** `PROJECT` khali chhorein, tasveerein upload karein (Kaggle: Add Data → Upload; Colab: Files) aur `PHOTOS`, `PROMPTS`, `LABELS` bharein.\n\n"
           "Har clip ~5 sec. T4 par LTX ~3-6 min/clip, Wan 2.2 bohat dheema. Ruk jaye to dobara chalayein, bane hue clips skip honge.\n"),
        code(PHOTO_MARK + "\n"
             "PROJECT = \"candle_diy\"  #@param {type:\"string\"}\n"
             "REPO = \"machandio91-debug/ai-studio-video\"  #@param {type:\"string\"}\n"
             "BRANCH = \"main\"  #@param {type:\"string\"}\n"
             "ENGINE_I2V = \"ltx\"  #@param [\"ltx\", \"wan22\", \"still\"]\n"
             "LANDSCAPE = False  #@param {type:\"boolean\"}\n"
             f"PHOTOS = \"{base}/photos\"  #@param {{type:\"string\"}}\n"
             "PROMPTS = \"\"\"\n(only used when PROJECT is empty) one motion prompt per photo\n\"\"\"\n"
             "LABELS = \"\"\"\n(only used when PROJECT is empty) one label per photo\n\"\"\"\n"
             "import os, subprocess, shutil\n"
             f"B = \"{base}\"; MUSIC = \"\"\n"
             "if PROJECT.strip():\n"
             "    tok = os.environ.get('GITHUB_TOKEN', '')\n"
             "    url = f'https://x-access-token:{tok}@github.com/{REPO}.git' if tok else f'https://github.com/{REPO}.git'\n"
             "    shutil.rmtree(f'{B}/repo', ignore_errors=True)\n"
             "    r = subprocess.run(['git', 'clone', '-q', '--depth', '1', '-b', BRANCH, url, f'{B}/repo'])\n"
             "    assert r.returncode == 0, 'Repo clone failed: check GITHUB_TOKEN secret (Contents: read) and BRANCH'\n"
             "    P = f'{B}/repo/projects/{PROJECT.strip()}'\n"
             "    PHOTOS = f'{P}/photos'; shutil.copy(f'{P}/prompts.txt', f'{B}/prompts.txt'); shutil.copy(f'{P}/labels.txt', f'{B}/labels.txt')\n"
             "    MUSIC = f'{P}/music.mp3' if os.path.exists(f'{P}/music.mp3') else ''\n"
             "    print('✅ project', PROJECT, '->', len(os.listdir(PHOTOS)), 'photos')\n"
             "else:\n"
             "    open(f'{B}/prompts.txt','w').write(PROMPTS.strip()+'\\n'); open(f'{B}/labels.txt','w').write(LABELS.strip('\\n')+'\\n')\n"
             "args = ['python', f'{B}/animate_images.py', PHOTOS, '--prompts', f'{B}/prompts.txt', '--labels', f'{B}/labels.txt',\n"
             "        '--engine', ENGINE_I2V, '--out', f'{B}/photo_clips', '--join', f'{B}/photo_video.mp4'] + (['--landscape'] if LANDSCAPE else []) + (['--music', MUSIC] if MUSIC else [])\n"
             "subprocess.run(args, check=True)\n"
             "print('🎬 done:', f'{B}/photo_video.mp4')\n"),
    ]


PHOTO_MD = "## 🖼️ Apni tasveerein asli video banayein (image-to-video, free GPU)"


def sync(nb_name, base):
    path = os.path.join(HERE, nb_name)
    nb = json.load(open(path, encoding='utf-8'))
    cells = nb['cells']
    targets = {f: f'%%writefile {base}/{f}' for f in FILES}
    seen = set(); last_write = 0
    for i, c in enumerate(cells):
        first = ''.join(c['source']).split('\n', 1)[0].strip()
        for f, head in targets.items():
            if first == head:
                c['source'] = (head + '\n' + open(os.path.join(HERE, f), encoding='utf-8').read()).splitlines(True)
                c['outputs'] = []; seen.add(f); last_write = i
    for f in FILES:
        if f not in seen:
            last_write += 1
            cells.insert(last_write, code(targets[f] + '\n' + open(os.path.join(HERE, f), encoding='utf-8').read()))
    for c in cells:   # engine choices
        s = ''.join(c['source'])
        if 'ENGINE = "' in s and '"wan22"' not in s:
            c['source'] = s.replace('"ltx", "wan"]', '"ltx", "wan", "wan22"]').splitlines(True)
    swaps = [   # GitHub Models was retired (July 2026): scripts now use a free Gemini key
        ('LLM_BACKEND = "github"  #@param ["github", "ollama"]', 'LLM_BACKEND = "auto"  #@param ["auto", "ollama"]'),
        ('# github = GitHub Models free API (GITHUB_TOKEN secret chahiye; fail ho to khud Ollama) | ollama = LLM apni GPU par',
         '# auto = free Gemini (GEMINI_API_KEY secret) ya Groq (GROQ_API_KEY); na ho to Ollama | ollama = LLM apni GPU par'),
        ('Free keys: stock videos + GitHub Models', 'Free keys: stock videos + Gemini AI'),
        ('GITHUB_TOKEN (Models: read) add karein', 'GEMINI_API_KEY (aistudio.google.com/apikey) add karein; GITHUB_TOKEN sirf private repo projects ke liye'),
        ('["PEXELS_API_KEY", "PIXABAY_API_KEY", "GITHUB_TOKEN"]', '["PEXELS_API_KEY", "PIXABAY_API_KEY", "GEMINI_API_KEY", "GROQ_API_KEY", "GITHUB_TOKEN"]'),
    ]
    for c in cells:
        s = ''.join(c['source'])
        if s.startswith('%%writefile'):
            continue
        t = s
        for a, b in swaps:
            t = t.replace(a, b)
        if t != s:
            c['source'] = t.splitlines(True)
    cells[:] = [c for c in cells if PHOTO_MARK not in ''.join(c['source']) and 'Apni tasveerein asli video' not in ''.join(c['source'])]
    cells.extend(photo_cells(base))
    json.dump(nb, open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print('synced', nb_name)


if __name__ == '__main__':
    for n, b in NOTEBOOKS.items():
        sync(n, b)
