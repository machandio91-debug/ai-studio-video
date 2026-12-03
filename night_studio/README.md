# 🌙 Night Studio — free, open-source YouTube video factory

Shaam ko topics daalein → raat bhar khud: **script (free LLM) → awaaz → realistic AI clips → editing → final MP4 + YouTube info**.

| Hissa | Tool (free) |
|---|---|
| Script + shot prompts | **Google Gemini** free API (default), Groq backup, ya Ollama + Qwen 2.5 7B apni GPU par |
| Voice | Kokoro TTS |
| Asli (real) stock videos | **Pexels + Pixabay** free API (license YouTube par istemal ki ijazat deta hai) |
| Realistic AI clips | LTX-Video (tez) ya Wan 2.1 1.3B (behtar) |
| Editing, music, captions | ffmpeg + original generated music |

## Kahan chalayein
| Jagah | File | Note |
|---|---|---|
| Google Colab (free T4) | `Night_Studio_Colab.ipynb` | Output Google Drive me. Tab khula rakhein. |
| Kaggle (free T4 x2) | `Night_Studio_Kaggle.ipynb` | **Save & Run All (Commit)** = browser band kar ke bhi ~12 ghante background run. Raat ke liye behtar. |
| Apna PC / RunPod | `setup_local.sh` | Nvidia GPU, kam se kam 16 GB VRAM behtar. Koi time limit nahi. |

## topics.txt
```
Why your savings account quietly loses value every year | 6 | 16:9
Why sunlight on your face is eight minutes old | 1 | 9:16
```
`topic | minutes | 16:9 (long) ya 9:16 (Shorts)`

## Waqt ka andaza (free T4)
- Script: 1–3 min per topic
- Har 5-sec clip: LTX ~2–5 min, Wan ~5–10 min
- 6-min video ≈ 25–35 shots ≈ **1.5–3 ghante**. Ek raat (Kaggle ~12 ghante) ≈ **3–5 lambi videos** ya **10–20 Shorts**.

## Zaroori
- Free LLM ki script Claude jitni achhi nahi hoti — **upload se pehle har video poori dekhein aur facts check karein.**
- Realistic AI footage → YouTube Studio me **Altered or synthetic content = Yes**.
- Ek hi template se roz bahut si milti julti videos YouTube ki *reused / mass-produced content* policy ka khatra badhati hain. Topic, style aur awaaz badalte rahein.
- Script writer ko original likhne ka hukm diya gaya hai, lekin LLM ghalti kar sakta hai.

## Test (bina GPU)
`python3 run_night.py topics.txt --engine dummy` — rang wale dummy clips se poora flow check hota hai (Ollama phir bhi chahiye).

## ENGINE kaun sa chunein
| ENGINE | Kya karta hai | GPU | Raftaar |
|---|---|---|---|
| `anim2d` | **2D flat cartoon animation** (17 original scene templates: space, sun, cells, body, city, nature, ocean, charts, money, globe, atom, clock, character, warning, brain…) + bade bold labels | **Nahi chahiye** | Tez (har 5-sec clip ~5–10 sec) |
| `stock` | Sirf asli stock videos (Pexels/Pixabay) | **Nahi chahiye** | Sab se tez (6-min video ~10–20 min) |
| `hybrid` (default) | Pehle stock, na mile to AI clip | Chahiye | Tez |
| `ltx` / `wan` | Sirf AI clips | Chahiye | Dheema |

## Free stock keys kaise lein (2 min)
- **Pexels:** pexels.com/api → Get Started → free account → API key copy
- **Pixabay:** pixabay.com/api/docs → login → page par aap ki key likhi hoti hai
- Key **chat ya code me paste na karein**. Kaggle: *Add-ons → Secrets* me `PEXELS_API_KEY` / `PIXABAY_API_KEY`. Colab: left side 🔑 Secrets.
- Har video ke saath `_sources.txt` banti hai (kaun si clip kis ki). Credit dena zaroori nahi, lekin achha hai.
- Stock footage hai to "Altered or synthetic content" ki zaroorat nahi; agar `hybrid` me koi AI clip bani ho to **Yes** chunein.

## 2D animation (`anim2d`) ke baare me
- Genre: flat 2D vector explainer (gehra background, chamakdar rang, glow, bade bold alfaaz). **Kisi channel ke characters ya pehchana jane wala style copy nahi** — sab templates aur character "Pip" original hain.
- LLM har shot ke liye `visuals: {scene, label}` chunta hai; na de to keywords (aur scene ki narration) se scene khud chuna jata hai.
- Har video ka rang ka palette title se badalta hai (4 palettes), taake videos ek jaisi na lagein.

## Free AI for scripts: Google Gemini (default) — `LLM_BACKEND = "auto"`
GitHub Models ko GitHub ne 30 July 2026 ko band kar diya, is liye ab Gemini use hota hai.
1. https://aistudio.google.com/apikey → apni Gmail se login → **Create API key** (free, card nahi chahiye).
2. Kaggle: *Add-ons → Secrets* me `GEMINI_API_KEY` naam se daalein (Colab: 🔑 Secrets). Key chat ya code me kabhi paste na karein.
3. Model khud chuna jata hai (Google se poochh kar naya free "flash" model); badalna ho to env `GEMINI_MODEL`.
4. Backup: `GROQ_API_KEY` (console.groq.com, free). Free hadd par khud intezaar karke dobara koshish karta hai, phir agla AI, phir Ollama.
