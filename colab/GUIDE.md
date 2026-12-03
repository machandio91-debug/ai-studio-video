# Realistic AI Video Maker — Guide

## Isme kya hai (sab open-source, GitHub / Hugging Face se)
| Kaam | Tool | License |
|---|---|---|
| Realistic video clips (tez) | **LTX-Video** (Lightricks) | LTX open-weights license: commercial use ki shart unki license me check karein |
| Realistic video clips (behtar quality) | **Wan 2.1 T2V 1.3B** (Alibaba) | Apache 2.0 |
| Voiceover | **Kokoro TTS** (kokoro-onnx) | Apache 2.0 |
| Editing, music, captions | ffmpeg + khud ka code | — |

## Files
- `Realistic_AI_Video_Maker.ipynb`: Google Colab notebook (sab kuch isi me hai)
- `pipeline.py`: wohi code, alag file me (notebook ke andar bhi embedded hai)
- `projects/desert_mulberry_realistic.json`: tayyar sample (9 scenes, 41 shots, ~7 min)
- `projects/test_small.json`: 4 shots ka chhota test project (pehle isi se try karein)

## Pehli dafa kaise chalayein
1. https://colab.research.google.com kholein, phir **File → Upload notebook**, phir `Realistic_AI_Video_Maker.ipynb` chunein.
2. **Runtime → Change runtime type → T4 GPU** (ya Pro ho to L4 / A100).
3. Step 2 (Settings) me:
   - `ENGINE`: pehle `ltx` (tez)
   - `PROJECT`: `upload_my_project_json`. Pehli dafa `test_small.json` upload karein, taake 10–20 min me pata chal jaye ke sab kaam kar raha hai.
4. **Runtime → Run all**. Drive connect ki ijazat dein.
5. Final video aap ke Google Drive ke `AI_Videos` folder me aayegi.

## Nayi video ke liye (aap ka kaam bas itna)
1. Mujhe topic / channel ka idea batayein.
2. Main aap ko ek nayi `project.json` dunga (script + har shot ka camera prompt).
3. Colab me `upload_my_project_json` chun kar wo file upload karein aur **Run all** dabayein.

## Waqt aur GPU
- Ek 5-second clip: LTX ~2–5 min (T4), Wan ~4–10 min (L4/A100).
- 40 shots wali video = kai ghante. Free Colab ka GPU time roz mehdood hota hai.
- **Resume:** Colab band ho jaye to dobara *Run all* karein. Jo clips Drive me ban chuki hain, wo dobara nahi banengi.

## Agar error aaye
- Step 6 ka aakhri hissa (laal text) copy karke mujhe bhej dein, main `pipeline.py` theek kar dunga.
- "CUDA out of memory" ya RAM crash: `ltx` engine use karein, ya Colab Pro me "High-RAM" on karein.
- Video kaali (black) frames de: Wan engine try karein (T4 par fp16 ka masla ho sakta hai).

## YouTube par upload se pehle
Ye realistic AI footage hai, is liye YouTube Studio me **"Altered or synthetic content" = Yes** zaroor chunein.
