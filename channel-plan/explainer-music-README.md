# Explainer music (apna, code se) – 10 Dec 2026 owner: "apna bahter music bana do"
`channel-plan/tools/explainer_music.py` – 100% code se bana original music. Koi copyright claim nahi, koi credit nahi.

| Style | Kab | Andaaz |
|---|---|---|
| `space` | space, planets, universe | cinematic pads + chamakti bell arpeggio + sub bass + soft kick, peak se pehle riser |
| `life` | biology, animals, body, health | soft piano arpeggio + pizzicato + halka shaker |
| `mystery` | black hole, unknown, danger | gehra drone + tick pulse + minor bells |
| `wonder` | discovery, khush ending | bright piano + pads + claps |

pipeline ke `audio.py` me purane music hisse ki jagah:
```python
import sys; sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render
st = render(tl, D, 'space', {'hook': 0.55, 'above': 0.4, 'core': 1.0, 'end': 0.7})  # stereo (n,2); scene key -> 0..1
mus = st.mean(1)[:n]  # agar baqi audio.py mono 'mus' expect karta hai; ya seedha stereo likho
```
Levels: 0–0.35 sirf pads, 0.35–0.65 + melody, 0.65+ + bass/drums. Hook ~0.55, info scenes 0.4–0.5, Version 1/2 ya climax 0.9–1.0, ending 0.6–0.7.
Har video ka style topic ke hisaab se chuno, aur lagatar 2 videos me same style na ho to behtar (Visual log ke saath "Music" bhi likho).

**Faisla (10 Dec 2026):** Owner ne naye music ke 4 sample (space/life/mystery/wonder) sun kar kaha "Sahi hain". Aage har video isi engine se.
