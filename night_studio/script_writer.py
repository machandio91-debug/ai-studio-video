#!/usr/bin/env python3
"""
Turn a topic into a project.json (script + shot prompts) with a FREE local LLM via Ollama.

  python script_writer.py "Why your savings lose value" --minutes 6 --out projects/
Requires: an Ollama server running (ollama serve) with a model pulled (default qwen2.5:7b).
"""
import argparse, json, os, re, sys, time, urllib.error, urllib.request

OLLAMA = os.environ.get('OLLAMA_URL', 'http://127.0.0.1:11434')
GH_URL = os.environ.get('GITHUB_MODELS_URL', 'https://models.github.ai/inference/chat/completions')
GH_MODEL = os.environ.get('GITHUB_MODELS_MODEL', 'openai/gpt-4o-mini')

SYSTEM = """You are a professional YouTube scriptwriter. You write ORIGINAL scripts only.
Rules:
- Never copy or closely paraphrase any existing video, book, article or channel. No famous characters.
- Natural, conversational English for a voice-over. Vary sentence length. No filler.
- Start with a hook that creates curiosity in the first 5 seconds.
- Use only well-known, checkable facts. If unsure, use words like "around" or "roughly". Never invent statistics.
- For money topics, include once: "This is general education, not financial advice."
- End with a short line asking viewers to follow for more.
Output ONLY valid JSON, no markdown."""

SCHEMA = """Return JSON exactly in this shape:
{
  "title": "short catchy title",
  "youtube_title_options": ["...", "...", "..."],
  "description": "2-3 sentence YouTube description",
  "hashtags": ["#One", "#Two", "#Three"],
  "scenes": [
    {"title": "chapter title",
     "narration": "4 to 8 spoken sentences",
     "shots": ["one realistic camera shot prompt per 1-2 sentences, describing a real-looking scene, camera move and lighting, no text on screen"],
     "stock_queries": ["2-4 word stock-footage search term for each shot, same order and count as shots, e.g. 'desert sand dunes'"],
     "visuals": [{"scene": "one of: space, sun, cell, body, city, nature, ocean, chart_up, chart_down, money, globe, atom, clock, character, warning, brain, abstract", "label": "1-3 BIG words to show on screen"}]}
"visuals" must have the same count and order as "shots".
  ]
}"""

def ollama(prompt, model, temperature=0.8, timeout=600):
    body = json.dumps({'model': model, 'system': SYSTEM, 'prompt': prompt, 'stream': False,
                       'format': 'json', 'options': {'temperature': temperature, 'num_ctx': 8192}}).encode()
    req = urllib.request.Request(OLLAMA + '/api/generate', data=body, headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read())['response']

GH_FALLBACK = [('https://models.inference.ai.azure.com/chat/completions', 'gpt-4o-mini')]   # older GitHub Models endpoint, same free token


def _json_only(text):
    """Pull the JSON object out of a reply that may be wrapped in prose or ``` fences."""
    text = text or ''
    m = re.search(r'\{.*\}', text, re.S)
    return m.group(0) if m else text


def github_llm(prompt, model=None, temperature=0.8, timeout=180):
    """GitHub Models (OpenAI-compatible). Needs env GITHUB_TOKEN with 'Models: read' permission.
    Tries the current endpoint, then the older one; retries rate limits and empty/garbled replies."""
    token = os.environ.get('GITHUB_TOKEN', '').strip()
    if not token:
        raise RuntimeError('GITHUB_TOKEN not set')
    errors = []
    for url, mdl in [(GH_URL, model or GH_MODEL)] + GH_FALLBACK:
        body = json.dumps({'model': mdl, 'temperature': temperature, 'max_tokens': 4000,
                           'response_format': {'type': 'json_object'},
                           'messages': [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': prompt}]}).encode()
        for attempt in range(4):
            req = urllib.request.Request(url, data=body, headers={'Content-Type': 'application/json', 'Accept': 'application/json',
                                                                  'Authorization': f'Bearer {token}'})
            try:
                with urllib.request.urlopen(req, timeout=timeout) as r:
                    raw = r.read()
                try:
                    data = json.loads(raw)
                    content = data['choices'][0]['message']['content']
                except (ValueError, KeyError, IndexError, TypeError):
                    raise RuntimeError(f'unexpected reply from {url}: {raw[:300]!r}')
                if not (content or '').strip():
                    raise RuntimeError(f'empty answer from {url}')
                return _json_only(content)
            except urllib.error.HTTPError as e:
                if e.code == 429 and attempt < 3:   # free-tier rate limit: wait and retry
                    wait = int(e.headers.get('retry-after') or 30 * (attempt + 1)); print(f'  GitHub Models rate limit, waiting {wait}s', flush=True); time.sleep(min(wait, 300)); continue
                errors.append(f'{url} HTTP {e.code}: {e.read()[:200]!r}'); break
            except (RuntimeError, urllib.error.URLError, TimeoutError) as e:
                print(f'  GitHub Models: {str(e)[:300]}', flush=True)
                if attempt < 2:
                    time.sleep(10 * (attempt + 1)); continue
                errors.append(str(e)[:300]); break
    raise RuntimeError('GitHub Models failed: ' + ' | '.join(errors))


def openai_compat(prompt, temperature=0.8, timeout=240):
    """Any OpenAI-compatible gateway, e.g. a self-hosted OmniRoute (https://github.com/cheaper-inference/OmniRoute, MIT).
    Env: OMNIROUTE_BASE_URL (e.g. http://localhost:20128/v1), OMNIROUTE_API_KEY, OMNIROUTE_MODEL (default 'auto')."""
    base = os.environ.get('OMNIROUTE_BASE_URL', '').strip().rstrip('/')
    key = os.environ.get('OMNIROUTE_API_KEY', '').strip()
    if not base:
        raise RuntimeError('OMNIROUTE_BASE_URL not set')
    if not base.endswith('/v1'):
        base += '/v1'
    body = json.dumps({'model': os.environ.get('OMNIROUTE_MODEL', 'auto'), 'temperature': temperature, 'max_tokens': 4000,
                       'response_format': {'type': 'json_object'},
                       'messages': [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': prompt}]}).encode()
    req = urllib.request.Request(base + '/chat/completions', data=body,
                                 headers={'Content-Type': 'application/json', 'Authorization': f'Bearer {key}'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'OmniRoute HTTP {e.code}: {e.read()[:200]!r}')
    return _json_only(data['choices'][0]['message']['content'])


def llm(prompt, model, backend):
    """backend: 'omniroute' (falls back to GitHub Models, then Ollama), 'github' (falls back to Ollama) or 'ollama'."""
    if backend == 'omniroute':
        try:
            return openai_compat(prompt)
        except Exception as e:
            print(f'  OmniRoute failed ({str(e)[:120]}); falling back to GitHub Models', flush=True)
        backend = 'github'
    gh_err = None
    if backend == 'github':
        try:
            return github_llm(prompt)
        except Exception as e:
            gh_err = str(e)[:600]
            print(f'  GitHub Models failed ({gh_err}); trying Ollama', flush=True)
    try:
        return ollama(prompt, model)
    except urllib.error.URLError as e:
        if gh_err:
            raise RuntimeError(f'No AI available. GitHub Models: {gh_err}. Ollama: not running ({e.reason})') from None
        raise

def valid(p, min_words):
    if not isinstance(p, dict) or not p.get('title') or not isinstance(p.get('scenes'), list) or len(p['scenes']) < 3:
        return 'need title and at least 3 scenes'
    for i, s in enumerate(p['scenes']):
        if not s.get('narration') or not isinstance(s.get('shots'), list) or not s['shots']:
            return f'scene {i + 1} needs narration and shots'
    words = sum(len(s['narration'].split()) for s in p['scenes'])
    if words < min_words:
        return f'script too short ({words} words, need {min_words})'
    return None

def write_project(topic, minutes, model, style, engine, voice, aspect, tries=4, backend='ollama'):
    target = int(minutes * 140)
    nscenes = max(4, round(minutes * 1.3))
    prompt = (f"Topic: {topic}\nWrite a {minutes}-minute video (about {target} words of narration total) "
              f"in {nscenes} scenes, each scene 2 to 4 shots.\n{SCHEMA}")
    last = None
    for k in range(tries):
        try:
            raw = llm(prompt + (f"\nYour previous answer was rejected: {last}. Fix it." if last else ''), model, backend)
            p = json.loads(raw)
        except Exception as e:
            last = f'invalid JSON or LLM error: {e}'; print('  retry:', last, flush=True); time.sleep(2); continue
        last = valid(p, int(target * 0.7))
        if last is None:
            p.update({'engine': engine, 'aspect': aspect, 'voice': voice, 'speed': 0.92, 'lang': 'en-us',
                      'style': style, 'music': 'auto', 'music_volume': 0.45, 'burn_captions': False, 'topic': topic})
            return p
        print('  retry:', last, flush=True)
    raise RuntimeError(f'could not get a valid script for "{topic}": {last}')

def slug(s):
    return re.sub(r'[^A-Za-z0-9]+', '_', s).strip('_')[:60] or 'video'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('topic'); ap.add_argument('--minutes', type=float, default=5)
    ap.add_argument('--model', default='qwen2.5:7b'); ap.add_argument('--out', default='projects')
    ap.add_argument('--engine', default='hybrid'); ap.add_argument('--voice', default='am_michael')
    ap.add_argument('--aspect', default='16:9')
    ap.add_argument('--llm', default=os.environ.get('LLM_BACKEND', 'ollama'), help='omniroute | github | ollama')
    ap.add_argument('--style', default='photorealistic documentary footage, natural lighting, highly detailed, smooth camera motion')
    a = ap.parse_args()
    p = write_project(a.topic, a.minutes, a.model, a.style, a.engine, a.voice, a.aspect, backend=a.llm)
    os.makedirs(a.out, exist_ok=True)
    path = os.path.join(a.out, slug(p['title']) + '.json')
    json.dump(p, open(path, 'w'), indent=2, ensure_ascii=False)
    print(path)

if __name__ == '__main__':
    main()
