"""Hook checker (channel-plan/HOOK_SYSTEM.md). Checks the 'hook' scene of a pipeline script.py, or a text given with --text.
Usage: python3 hook_check.py pipelines/<folder>/script.py [--short]   |   python3 hook_check.py --text "..." [--short]
Automatic checks score up to 7 points; the 3 manual points (escalating beats on screen, premise timing, frame 1 = thumbnail)
are listed for you to confirm. Pass = auto >= 6 and you confirm the manual ones (total >= 9/10, owner 21 Dec)."""
import re, sys, importlib.util

def load(path):
    sp = importlib.util.spec_from_file_location('s', path); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    return next(t for k, _, t in m.SCENES if k == 'hook')

BANNED = ['today', 'in this video', "let's", 'have you ever wondered', 'imagine', 'hi ', 'hello', 'subscribe', 'what if']
NUM = re.compile(r"\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|half|double|triple)\b", re.I)
FLIP = re.compile(r"\b(but|yet|you don't|you can't|you haven't|you didn't|haven't|it's not|isn't|wasn't|without|nothing|still|safe|wrong|actually|instead)\b", re.I)

def check(text, short):
    sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+', text) if s.strip()]
    words = lambda s: len(s.split())
    first = sents[0]; lim = 9 if short else 14
    res = []
    res.append((words(first) <= lim and re.search(r"\byou(r)?\b", first, re.I) is not None, f"1. first sentence <= {lim} words with 'you' ({words(first)} words)"))
    low = ' '.join(sents[:2]).lower()
    plain_q = '?' in first and words(first) <= lim + 1        # H7 PLAIN QUESTION: a short, complete question may open the video (31 Dec 2026)
    if plain_q: low = low.replace('what if', '', 1)
    res.append((not any(low.startswith(b) or (' ' + b) in ' ' + low for b in BANNED), "2. no set-up/banned opener in the first 2 sentences (today / imagine / what if / let's ...)"))
    res.append((bool(NUM.search(' '.join(sents[:2]))), "3. a number or concrete size in the first 2 sentences"))
    res.append((any(FLIP.search(s) for s in sents[:3]), "4. contradiction / calm-wrong detail in the first 3 sentences (but / you don't / nothing ...)"))
    res.append((any(words(s) <= 6 for s in sents[1:]), "6. a flip line of <= 6 words"))
    avg = sum(words(s) for s in sents) / len(sents)
    res.append((avg <= 10, f"9. average sentence length <= 10 words ({avg:.1f})"))
    whole = text.lower()
    res.append((not any(b in whole for b in ['in this video', 'subscribe', 'hello', 'have you ever wondered']), "banned words anywhere in the hook"))
    score = sum(ok for ok, _ in res)
    for ok, msg in res: print(('  OK   ' if ok else '  FIX  ') + msg)
    print(f"AUTO SCORE {score}/7  ->  {'PASS (confirm manual points)' if score >= 6 else 'REWRITE THE HOOK'}")
    print("  manual: 5. three escalating beats = 3 new pictures | 7. premise in one sentence by 0:06 Short / 0:20 Long | 8. promises all answered | 10. frame 1 = thumbnail moment  (total must be >= 9/10)")
    return score

if __name__ == '__main__':
    a = sys.argv[1:]; short = '--short' in a; a = [x for x in a if x != '--short']
    text = a[a.index('--text') + 1] if '--text' in a else load(a[0])
    sys.exit(0 if check(text, short) >= 6 else 1)
