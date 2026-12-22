# Vertical Short template (house style) – "What If Earth Lost Its Magnetic Field?"
Copy of `pipelines/venus_video` for **1080x1920 Shorts** (30–50 s): `lib.js` (W=1080,H=1920), captions at y=1420, tighter TTS pauses (GAP 0.3, LEAD 0.15, TAIL 0.35), bubble-diver mascot copied from venus `scenes.js`.
Build: put Kokoro models in `models/` → `python3 tts.py && ./build.sh` → `final.mp4`. Stills: `node render.js still 2,8,15 .`
Font: Montserrat (OFL, `fonts/OFL.txt`).
