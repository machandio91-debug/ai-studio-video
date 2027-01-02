"""Every number, record and "it is safe" in a video needs its source BEFORE the upload (owner, 2 Jan 2027).
Two Shorts had to be hidden because one spoken line was wrong (Mercury's day "longer than" two of its years; "you'd walk out fine" of 120 C air).

info.json of a YouTube video needs:
  "facts": [{"say": "<words copied from the spoken line>", "source": "https://..."}, ...]
  "source" is the page you opened and read for this video, or "own calculation: <the sum>", or "our story: <why this is no claim>".
  A video without speech lists the numbers on its screen the same way (at least 2).
Look again at words like longer / shorter / equal, at units, and at a missing limit ("for a few minutes").
It checks that nobody forgot a line. Whether the source says it is the chat's honest work: open it, do not write it from memory.

  python studio_agent/fact_check.py ready/<folder>      # lists the lines that still need a source
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLAIM = re.compile(
    r"\d|\b(eleven|twelve|(thir|four|fif|six|seven|eigh|nine)teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundreds?|thousands?|"
    r"millions?|billions?|trillions?|percent|degrees?|half|twice|double|triple)\b|\b(two|three|four|five|six|seven|eight|nine|ten) "
    r"(times|years?|days?|hours?|minutes?|seconds?|months?|weeks?|met(er|re)s?|feet|miles?|kilomet(er|re)s?|kilos?|pounds?|tons?|lit(er|re)s?)\b|"
    r"\b(more|less|longer|shorter|bigger|smaller|faster|slower|heavier|hotter|colder|taller|deeper|stronger) than\b|"
    r"\b(biggest|largest|fastest|slowest|longest|heaviest|hottest|coldest|tallest|deepest|strongest|deadliest|oldest)\b|"
    r"\b(safe|safely|harmless|survive|survived|deadly|kills?|poison\w*|cures?|prevents?)\b|\b(won't|can't|doesn't) (hurt|harm|kill)\b|\bwalk (out|away)\b", re.I)


def norm(t):
    return ' '.join(re.findall(r"[a-z0-9']+", str(t).lower().replace('’', "'")))


def spoken(info):
    import seo
    path = os.path.join(ROOT, str(info.get('timeline') or ''))
    if info.get('timeline') in (None, '', seo.SILENT) or not os.path.exists(path):
        return []
    try:
        return [' '.join(s['text'].split()) for scene in json.load(open(path, encoding='utf-8')) for s in scene.get('sents', [])]
    except (ValueError, AttributeError, KeyError, TypeError):
        return []      # seo.py reports a broken timeline


def dead_links(info, opener=None):
    """Sources whose page does not exist (an invented or mistyped link). Runs in the upload job, which has open internet.
    A site that blocks robots or answers late is only noted, never counted."""
    import urllib.error, urllib.request
    opener, out = opener or urllib.request.urlopen, []
    for url in sorted({str(f.get('source')).strip() for f in info.get('facts') or [] if isinstance(f, dict) and str(f.get('source')).startswith('http')}):
        try:
            opener(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; link check)'}), timeout=15).close()
        except urllib.error.HTTPError as e:
            if e.code in (404, 410):
                out.append(f'facts: this source page does not exist ({e.code}): {url}')
            else:
                print(f'note: could not open {url} ({e.code})')
        except urllib.error.URLError as e:
            if 'Name or service not known' in str(e) or 'No address associated' in str(e):
                out.append(f'facts: this source site does not exist: {url}')
            else:
                print(f'note: could not open {url} ({e.reason})')
        except Exception as e:
            print(f'note: could not open {url} ({type(e).__name__})')
    return out


def problems(info):
    facts = info.get('facts')
    if not isinstance(facts, list) or not all(isinstance(f, dict) for f in facts or [0]):
        facts, out = [], ['info.json needs "facts": [{"say": "<words from the spoken line>", "source": "https://... | own calculation: ... | our story: ..."}] (studio_agent/fact_check.py)']
    else:
        out = []
    for f in facts:
        say, src = norm(f.get('say')), str(f.get('source') or '').strip()
        if len(say.split()) < 2:
            out.append(f'facts: "say" is too short: {f.get("say")!r}')
        if not re.match(r'https?://[^/\s]+\.[^/\s]+/\S', src) and not (re.match(r'(own calculation|our story):', src) and len(src.split()) >= 6):
            out.append(f'facts: "{f.get("say")}" needs the page you read (https://...), "own calculation: <the sum>" or "our story: <why>"')
    if info.get('timeline') == 'no speech':
        if len(facts) < 2:
            out.append('facts: list the numbers on the screen with their sources (at least 2)')
        return out
    says = [norm(f.get('say')) for f in facts if norm(f.get('say'))]
    for line in spoken(info):
        if CLAIM.search(line) and not any(s in norm(line) or norm(line) in s for s in says):
            out.append(f'facts: no source yet for the spoken line "{line}"')
    return out


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    bad = problems(json.load(open(os.path.join(sys.argv[1], 'info.json'), encoding='utf-8')))
    print('\n'.join(bad) or 'OK')
    sys.exit(bool(bad))
