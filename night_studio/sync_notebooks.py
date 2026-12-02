#!/usr/bin/env python3
"""
Copy the current source files into the Kaggle and Colab notebooks (their %%writefile cells),
add cells for new files, and add the "Animate my photos" section. Run after changing any file:

  python night_studio/sync_notebooks.py
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ['pipeline.py', 'script_writer.py', 'run_night.py', 'stock.py', 'animate_images.py',
         'anim2d/anim2d.py', 'anim2d/anim.html', 'anim2d/icons.py']
NOTEBOOKS = {'Night_Studio_Kaggle.ipynb': '/kaggle/working', 'Night_Studio_Colab.ipynb': '/content'}
PHOTO_MARK = '#@title 🖼️ Animate my photos'


def code(src):
    return {'cell_type': 'code', 'metadata': {}, 'execution_count': None, 'outputs': [], 'source': src.splitlines(True)}


def md(src):
    return {'cell_type': 'markdown', 'metadata': {}, 'source': src.splitlines(True)}


def photo_cells(base):
    return [
        md("## 🖼️ Apni tasveerein asli video banayein (image-to-video, free GPU)\n"
           "1. Tasveerein upload karein (Kaggle: **Add Data → Upload** ek dataset; Colab: left panel Files).\n"
           "2. Neeche `PHOTOS` folder, har tasveer ki harkat (`PROMPTS`) aur labels likhein, **ek line ek tasveer**, usi tarteeb mein.\n"
           "3. Chalayein. Har clip ~5 sec. T4 par LTX ~3-6 min/clip, Wan 2.2 bohat dheema. Ruk jaye to dobara chalayein, bane hue clips skip honge.\n"),
        code(PHOTO_MARK + "\n"
             f"PHOTOS = \"{base}/photos\"  #@param {{type:\"string\"}}\n"
             "ENGINE_I2V = \"ltx\"  #@param [\"ltx\", \"wan22\", \"still\"]\n"
             "LANDSCAPE = False  #@param {type:\"boolean\"}\n"
             "PROMPTS = \"\"\"\n"
             "The woman smiles and lifts the terracotta pot slightly toward the camera\n"
             "She wipes the terracotta pot with a linen cloth in slow circles\n"
             "\"\"\"\n"
             "LABELS = \"\"\"\n"
             "DIY Candle Holders\n"
             "Step 1 · Wipe them clean\n"
             "\"\"\"\n"
             f"open('{base}/prompts.txt','w').write(PROMPTS.strip()+'\\n'); open('{base}/labels.txt','w').write(LABELS.strip('\\n')+'\\n')\n"
             f"!cd {base} && python animate_images.py \"$PHOTOS\" --prompts prompts.txt --labels labels.txt --engine $ENGINE_I2V "
             f"--out {base}/photo_clips --join {base}/photo_video.mp4 $([ \"$LANDSCAPE\" = \"True\" ] && echo --landscape)\n"),
    ]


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
    if not any(PHOTO_MARK in ''.join(c['source']) for c in cells):
        cells.extend(photo_cells(base))
    json.dump(nb, open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print('synced', nb_name)


if __name__ == '__main__':
    for n, b in NOTEBOOKS.items():
        sync(n, b)
