# Open-source repos: kaunse system mein lage, kaunse nahi, aur kyun

Aapke channels **monetized** hain, isliye har repo ka **license** check kiya. Sirf wohi lagaye jo commercial (paise wale) istemal ki ijazat dete hain.
⭐ = GitHub stars (December 2026).

**Sab kuch aik jagah: `docs/STUDIO_INDEX.md`** (kaunsa tool kis kaam ke liye, kaise). Ye file licence aur wajah ke liye hai.

## ✅ System mein lag gaye

| Repo | License | Kya kaam | Kahan |
|---|---|---|---|
| [microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji) ⭐10k | MIT | 1,400+ flat vector icons. 2D videos mein topic ke hisaab se khud chune jate hain (volcano, rocket, credit card…) aur pop/float/glow animation ke saath aate hain | `night_studio/anim2d/icons.py`, scene `icons` |
| [Lightricks/LTX-Video](https://github.com/Lightricks/LTX-Video) ⭐11.5k | Apache-2.0 | Realistic AI video, text se aur **aapki tasveer se**. Free Kaggle T4 par chalta hai | engine `ltx`, `animate_images.py --engine ltx` |
| [Wan-Video/Wan2.2](https://github.com/Wan-Video/Wan2.2) ⭐19k | Apache-2.0 | Naya, zyada sharp 720p video model (TI2V-5B): text-to-video aur image-to-video | engine `wan22`, `animate_images.py --engine wan22` |
| [Wan-Video/Wan2.1](https://github.com/Wan-Video/Wan2.1) ⭐17.5k | Apache-2.0 | Halka 1.3B model | engine `wan` |
| [hexgrad/kokoro](https://github.com/hexgrad/kokoro) ⭐10.5k | Apache-2.0 | Free narrator aawaz | sab videos |
| [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute) ⭐91k | MIT | Free AI gateway: ek hi OpenAI jaisa endpoint, peeche bohat se free/paid LLM providers. Script likhne ke liye `--llm omniroute`; fail ho to khud Gemini/Groq par chala jata hai | `night_studio/script_writer.py`, `docs/OMNIROUTE.md` |
| [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) ⭐33k | Code MIT, guides CC BY-NC (apni films banane ki khaas ijazat, commercial bhi) | 99 film styles (watercolor, woodcut, blueprint, 3D map…) jo code se bante hain, bina GPU. Banayi hui films hamari, credit zaroori nahi. Unki guides is public repo mein **commit nahi** karni | skill `film-styles`, library `~/lemo-opuscar` mein |
| [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) | Apache-2.0 | Camera moves, transitions aur text reveals ki recipes (Remotion). Us ka music use **nahi** karna | skill `studio-tools` |
| [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) | MIT (gallery font alag) | 244 pixel-art effects: aag, dhamaka, barish, confetti | skill `studio-tools` |
| [ManimCommunity/manim](https://github.com/ManimCommunity/manim) ⭐43k | MIT | Charts, graphs aur diagram animation (LaTeX ke bina) | skill `studio-tools` |
| [librosa/librosa](https://github.com/librosa/librosa) | ISC | Music ki beat dhoondta hai, taake cuts beat par aayen | skill `studio-tools` |
| [pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier) | MIT (Rapier Apache-2.0) | 3D physics: girna, takrana, dher lagna | `remotion/src/components/bakedPhysics.tsx` |
| [Blender `bpy`](https://pypi.org/project/bpy/) | GPL (renders hamare) | Asli 3D render, bina window aur bina GPU | skill `studio-tools` |
| [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | GPL-3.0 (renders hamare) | Claude se Blender app chalana, **sirf laptop par** | skill `studio-tools` |
| [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) ⭐7.8k | MIT (sounds bhi commercial free, credit zaroori nahi) | Sound effects likh kar banayein: whoosh, pop, dhamaka, pani, hawa. Bina GPU, seconds mein | skill `studio-tools` |
| [mirli-ai/soundbox](https://github.com/mirli-ai/soundbox) (naya naam Mirli) | App MIT, har model ki apni licence: sirf MiDashengLM-Gen (Apache-2.0) aur ACE-Step (MIT) | AI sound effects aur music. GPU ke baghair bohat slow. Us ki aawaz / clone **use nahi** karni | skill `studio-tools` |
| [petergpt/cpp-3d-styles](https://github.com/petergpt/cpp-3d-styles) | MIT | 630 handmade 3D looks (clay, origami, voxel), bina GPU | skill `film-styles` |
| [NVIDIA/SkillSpector](https://github.com/NVIDIA/SkillSpector) | Apache-2.0 | Bahar ki nayi skill lagane se pehle khatra dhoondta hai | skill `studio-tools` |
| [bynne2602/muse2api](https://github.com/bynne2602/muse2api) | MIT (unofficial) | Meta Muse clips. Account ka khatra hai, sirf doosra account use karein | `studio_agent/muse_provider.py` |

**Note:** LTX aur Wan GPU par chalte hain. Yahan GPU nahi hai, isliye inka code sirf bina-GPU wale raste se test hua hai. Pehli dafa Kaggle/Colab par chala kar dekhein.

## 🖼️ Naya tool: apni tasveerein asli video banayein
`night_studio/animate_images.py`: photos + har tasveer ki harkat ka prompt → 5 second clips → labels aur music ke saath ek video.
Kaggle/Colab notebooks mein "🖼️ Animate my photos" ka hissa jud gaya hai (`sync_notebooks.py` se notebooks hamesha code ke mutabiq rehti hain).

## 🔜 Achhe hain, baad mein lag sakte hain

| Repo | License | Kyun abhi nahi |
|---|---|---|
| [lllyasviel/FramePack](https://github.com/lllyasviel/FramePack) ⭐17k | Apache-2.0 | 6 GB GPU par lambi image-to-video. Lekin yeh ek app (Gradio) hai, library nahi; alag se Kaggle par chal sakta hai |
| [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas) ⭐20k | MIT | Code se animation (TypeScript). Hamara canvas engine yahi kaam karta hai |
| [black-forest-labs/flux](https://github.com/black-forest-labs/flux) ⭐26k | Apache-2.0 (sirf FLUX.1 **schnell**) | Illustrations/keyframes banana. FLUX.1 **dev** non-commercial hai, woh mat lena |
| [leejet/stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp) ⭐8k | MIT | Wan/Flux ko kam taqat wale computer par chalana |
| [zai-org/CogVideo](https://github.com/zai-org/CogVideo) ⭐13k | code Apache-2.0 | Model weights ka license alag hai, commercial se pehle padhna zaroori |
| [Lightricks/LTX-2](https://github.com/Lightricks/LTX-2) ⭐10k | code Apache-2.0 | Aawaz + video ek saath. Weights ka license aur GPU zaroorat check karni hai |
| [remotion-dev/remotion](https://github.com/remotion-dev/remotion) ⭐77k | Special | Akele creator ya 3 logon tak ki company ke liye free, bari company ke liye paid |

## Viral research ka tareeqa
[TubeLabHQ/youtube-research-skills](https://github.com/TubeLabHQ/youtube-research-skills) (MIT, (c) 2026 TubeLab): sirf tareeqa liya, apne lafzon mein `.claude/skills/viral-research/`. Un ka paid data nahi, kaam hamare vidIQ se.

[ravsau/youtuber-skills](https://github.com/ravsau/youtuber-skills) (MIT, (c) 2026 CloudYeti): SHIP / FIX / KILL gate aur retention check ka tareeqa, apne code aur lafzon mein (`studio_agent/ship_gate.py`, `viral-research` part C).

[enricpedro/factum-skills](https://github.com/enricpedro/factum-skills) (MIT + credit: Enric, x.com/enricpedro, aur Factum Club, factumclub.com): "Reviewer View" ka khayal, apna code (`studio_agent/reviewer_facts.py`, `viral-research` part D). "AdsPower Check" nahi liya: browser ki pehchan badalne wali cheez hamare kaam ki nahi.

## ❌ Jaan boojh kar nahi lagaye

| Repo | Wajah |
|---|---|
| [Vincentwei1021/anything2explainer](https://github.com/Vincentwei1021/anything2explainer) ⭐3.7k | Behtareen explainer tool, lekin license **PolyForm Noncommercial**. Monetized channel par author ki ijazat ke baghair mana |
| [facebookresearch/audiocraft](https://github.com/facebookresearch/audiocraft) (MusicGen) | Code MIT, lekin model weights **CC-BY-NC** (non-commercial). Music hum khud code se banate hain |
| [hfg-gmuend/openmoji](https://github.com/hfg-gmuend/openmoji) | CC BY-SA (share-alike) shart. Is ki jagah MIT wala Fluent Emoji liya |
| Tencent HunyuanVideo | Apna license, kuch mulkon par pabandi, aur 45 GB+ GPU chahiye |
| "kurzgesagt-animation-studio" jaise repos | Koi license nahi (yani istemal ki ijazat nahi), aur ek khaas channel ka style naqal karte hain |

## Kurzgesagt jaisa look
Hum **genre** banate hain: flat vector, gehre rang aur glow, space/science, simple shapes. Kisi channel ke characters (jaise unke birds), logo ya exact style copy nahi karte. Pichhle channels spam/copy ki wajah se band hue the, isliye yeh hadd zaroori hai.

## The "12 free GitHub AI repos" Reel, checked 30 Dec 2026 (owner asked)
| Repo | Licence | For us |
|---|---|---|
| Cinetic (`Leonxlnx/cinetic`) | MIT | **Added** to `studio-tools`: motion design guide and tools |
| Upscayl (`upscayl/upscayl`) | AGPL-3.0, desktop app | **Its kind of engine added** (Real-ESRGAN, BSD-3) as `upscale` in `studio-tools`; the app itself is fine on the laptop |
| whisper.cpp (`ggml-org/whisper.cpp`) | MIT | Already covered: `faster-whisper` checks our narration |
| Ollama (`ollama/ollama`) | MIT | Already an option in `night_studio/script_writer.py`; needs an own computer that stays on |
| ComfyUI (`Comfy-Org/ComfyUI`) | GPL-3.0 | Not now: needs a GPU; the Kaggle notebooks do this job. Every model has its own licence |
| VoiceStudio (`debpalash/VoiceStudio`) | AGPL-3.0 | No: the owner's voice is already cloned, and the recording never goes into another tool |
| MoneyPrinterTurbo (`harry0703/MoneyPrinterTurbo`) | MIT | **No:** one-click videos from stock clips on one template is the mass-produced content YouTube stops paying for |
| Freefall (`walidboulanouar/freefall`) | MIT | No: a Mac app that clicks on your screen; no use for the videos |
| n8n (`n8n-io/n8n`) | own "fair-code" licence | No: GitHub Actions and the scheduled tasks already do this, without a server |
| Open WebUI, Penpot, Immich | own / MPL-2.0 / AGPL-3.0 | No: chat window, design app and photo backup; each needs an own server |

## "7 GitHub Repos for AI Agents", checked 30 Dec 2026 (owner's list)
| Repo | Licence | For us |
|---|---|---|
| `cathrynlavery/diagram-design` | MIT | **Added** to `studio-tools` as `diagrams`: layouts for photo posts and explainer scenes |
| `K-Dense-AI/scientific-agent-skills` | MIT | **2 of 177 added** as `papers`: study search and evidence checklist. The rest is lab, medicine and chemistry software |
| `browser-use/browser-use` | MIT | No: Playwright is already here; automatic clicking on YouTube / Facebook is a risk for the accounts, we use their official APIs |
| `rohitg00/agentmemory` | Apache-2.0 | No: `CLAUDE.md`, the playbooks and the logs are the memory, and every chat already reads them |
| `volcengine/OpenViking` | AGPL-3.0 | No: another memory system, needs its own server |
| `mukul975/Anthropic-Cybersecurity-Skills` | Apache-2.0 | No: security work, nothing for videos (not made by Anthropic, despite the name) |
| `walkinglabs/awesome-harness-engineering` | CC0-1.0 | No: a reading list for programmers |
