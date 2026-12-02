# Projects: apni tasveerein → asli chalti video

Har project ek folder hai. Kaggle/Colab notebook usay naam se GitHub se utha leta hai.

```
projects/<naam>/
  photos/01.jpg, 02.jpg, ...   tasveerein, isi tarteeb mein video banegi
  prompts.txt                  har tasveer ki harkat, ek line ek tasveer (English behtar)
  labels.txt                   screen par likha step, ek line ek tasveer (khali line = koi label nahi)
  music.mp3                    background music (make_music.py se)
  fb_caption.txt               upload ke liye caption (optional)
```

## Video kaise banayein (Kaggle, free GPU)
1. Kaggle par `night_studio/Night_Studio_Kaggle.ipynb` kholein.
   Settings: **Accelerator → GPU T4 x2**, **Internet → On**.
2. **Add-ons → Secrets** mein `GITHUB_TOKEN` hona chahiye, jis mein is repo ki **Contents: read** ijazat ho
   (wahi token jo GitHub Models ke liye hai; github.com → Settings → Developer settings → Fine-grained tokens → us token mein repo + Contents: Read add karein).
3. Upar se cells chalayein: GPU check → 🔑 secrets → install → saare `%%writefile` cells.
4. Neeche **🖼️ Animate my photos** cell:
   - `PROJECT = candle_diy`
   - `ENGINE_I2V = ltx`
   - `BRANCH = main` (agar branch merge nahi hui to `video-pipeline-setup`)
5. Run. 12 tasveerein × ~3-6 min = ~40-70 min. Video `/kaggle/working/photo_video.mp4` par milegi (Output tab).
   Ruk jaye to dobara chalayein, bane hue clips skip honge.

## Naya project
Kisi bhi Claude chat mein kahein: "naya project banao `<naam>`, yeh tasveerein hain". Claude `CLAUDE.md` parh kar yahi folder bana dega.
Ya khud: folder copy karein, tasveerein badlein, `prompts.txt` / `labels.txt` likhein, phir music banayein:
```
python night_studio/make_music.py projects/<naam>/music.mp3 --seconds 62 --style upbeat
```
Styles: `upbeat` (DIY/lifestyle), `lofi`, `ambient` (science/nature), `tension` (suspense). Har `--seed` naya gaana deta hai.

## Bina GPU ke preview (sirf zoom, asli harkat nahi)
```
python night_studio/animate_images.py projects/candle_diy/photos --prompts projects/candle_diy/prompts.txt --labels projects/candle_diy/labels.txt --engine still --join preview.mp4 --music projects/candle_diy/music.mp3
```

## Projects
| Naam | Kya hai | Kahan post |
|---|---|---|
| `candle_diy` | DIY terracotta candle holders, 12 steps, American cozy style | Facebook Reels (Diya & Decor) |
