"""How fast and how does the reference creator talk? (owner 21 Dec: "jaise wo creator bolta hai aise he ye bhi bole")
Save the vidIQ transcript text ("[m:ss] words ..." lines) to a file, then:
    python channel-plan/tools/ref_pace.py transcript.txt [--short]
Prints the reference's words per minute, words per sentence and how much it pauses, and the narrator settings to use:
STYLE (hook / calm / suspense) and TARGET_WPM for our tts.py. We copy PACE and DELIVERY only, never the voice:
the narration is always the owner's own cloned voice (studio_agent/narrator.py)."""
import re, sys
txt = open(sys.argv[1]).read(); short = '--short' in sys.argv
rows = [(int(m[1]) * 60 + int(m[2]), m[3]) for m in re.finditer(r'\[(\d+):(\d+)\]\s*([^\[\n]*(?:\[(?!\d+:)[^\]]*\][^\[\n]*)*)', txt)]
if len(rows) < 3: sys.exit('need the timestamped transcript ([m:ss] lines)')
clean = lambda s: re.sub(r'\[[^\]]*\]|>>', '', s)
wpms, words_all, secs = [], 0, 0
for (t0, a), (t1, _) in zip(rows, rows[1:]):
    w = len(clean(a).split()); dt = t1 - t0
    if dt <= 0 or w < 4: continue                 # skip music-only / visual-only gaps
    wpms.append(w / dt * 60); words_all += w; secs += dt
wpms.sort(); med = wpms[len(wpms) // 2]
body = ' '.join(clean(a) for _, a in rows)
sents = [s for s in re.split(r'(?<=[.?!])\s+', body) if s.split()]
wps = sum(len(s.split()) for s in sents) / max(1, len(sents))
q = body.count('?') / max(1, len(sents))
print(f'reference pace: median {med:.0f} wpm (talking parts), {words_all / secs * 60:.0f} wpm overall; {wps:.1f} words/sentence; {q:.0%} questions')
if med >= 165: style = 'hook'
elif med <= 125 and wps <= 12: style = 'calm' if not short else 'suspense'
else: style = 'hook' if short else 'calm'
target = max(110, min(175, round(med)))
print(f'use: NARRATOR_STYLE={style} TARGET_WPM={target}   (pace only, the voice stays the owner\'s)')
