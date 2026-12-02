#!/usr/bin/env python3
"""
Turn a topic into a project.json (script + shot prompts) with a FREE AI:
Google Gemini (GEMINI_API_KEY), Groq (GROQ_API_KEY), a self-hosted OmniRoute, or local Ollama.

  python script_writer.py "Why your savings lose value" --minutes 6 --out projects/
Local option: an Ollama server running (ollama serve) with a model pulled (default qwen2.5:7b).
"""
import argparse, json, os, re, sys, time, urllib.error, urllib.request

OLLAMA = os.environ.get('OLLAMA_URL', 'http://127.0.0.1:11434')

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

def _json_only(text):
    """Pull the JSON object out of a reply that may be wrapped in prose or ``` fences."""
    text = text or ''
    m = re.search(r'\{.*\}', text, re.S)
    return m.group(0) if m else text


# Free OpenAI-compatible AI providers, tried in this order when their key is set.
# (GitHub Models was retired by GitHub on 30 July 2026, so it is no longer used.)
PROVIDERS = [
    # name, env with the base URL (or default), env with the key, env with the model, default models to try
    ('omniroute', 'OMNIROUTE_BASE_URL', None, 'OMNIROUTE_API_KEY', 'OMNIROUTE_MODEL', ['auto']),
    ('gemini', 'GEMINI_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta/openai', 'GEMINI_API_KEY', 'GEMINI_MODEL',
     ['gemini-flash-latest', 'gemini-flash-lite-latest']),
    ('groq', 'GROQ_BASE_URL', 'https://api.groq.com/openai/v1', 'GROQ_API_KEY', 'GROQ_MODEL',
     ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b']),
]


def _provider(name):
    for p in PROVIDERS:
        if p[0] == name:
            return p
    raise ValueError(f'unknown AI provider {name}')


def _discover(base, key, name):
    """Ask the provider which models it offers now (names change often). Gemini: newest text 'flash' models first."""
    if name != 'gemini':
        return []
    try:
        req = urllib.request.Request(base + '/models', headers={'Authorization': f'Bearer {key}', 'User-Agent': 'studio-agent'})
        with urllib.request.urlopen(req, timeout=30) as r:
            ids = [m.get('id', '').split('/')[-1] for m in json.loads(r.read()).get('data', [])]
    except Exception:
        return []
    bad = ('image', 'tts', 'audio', 'live', 'embed', 'vision', 'thinking', 'exp', 'preview', 'robotics', 'computer')
    flash = [i for i in ids if 'flash' in i and not any(b in i for b in bad)]
    ver = lambda i: [float(x) for x in re.findall(r'(\d+(?:\.\d+)?)', i)[:1]] or [0]
    return sorted(flash, key=lambda i: (ver(i), 'lite' not in i), reverse=True)[:6]


def chat(name, prompt, temperature=0.8, timeout=240):
    """One provider: try its models, retry rate limits and empty/garbled replies. Returns JSON text."""
    _, base_env, base_default, key_env, model_env, models = _provider(name)
    base = (os.environ.get(base_env) or base_default or '').strip().rstrip('/')
    key = os.environ.get(key_env, '').strip()
    if not base:
        raise RuntimeError(f'{base_env} not set')
    if name != 'omniroute' and not key:
        raise RuntimeError(f'{key_env} not set')
    if name == 'omniroute' and not base.endswith('/v1'):
        base += '/v1'
    if os.environ.get(model_env):
        models = [os.environ[model_env]]
    else:
        models = list(dict.fromkeys(models[:1] + _discover(base, key, name) + models[1:]))
    errors = []
    for rnd in range(2):                 # busy (503) / quota (429): move to the next model fast, then one more round
        for mdl in models:
            body = json.dumps({'model': mdl, 'temperature': temperature, 'max_tokens': 8000,
                               'messages': [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': prompt}]}).encode()
            req = urllib.request.Request(base + '/chat/completions', data=body,
                                         headers={'Content-Type': 'application/json', 'Accept': 'application/json',
                                                  'Authorization': f'Bearer {key}', 'User-Agent': 'studio-agent'})
            try:
                with urllib.request.urlopen(req, timeout=timeout) as r:
                    raw = r.read()
                try:
                    content = json.loads(raw)['choices'][0]['message']['content']
                except (ValueError, KeyError, IndexError, TypeError):
                    raise RuntimeError(f'unexpected reply: {raw[:300]!r}')
                if not (content or '').strip():
                    raise RuntimeError('empty answer')
                print(f'  AI: {name} {mdl}', flush=True)
                return _json_only(content)
            except urllib.error.HTTPError as e:
                msg = e.read()[:200]
                print(f'  {name} {mdl}: HTTP {e.code}', flush=True)
                errors.append(f'{mdl} HTTP {e.code}: {msg!r}')
                if e.code in (401, 403):
                    raise RuntimeError(f'{name} key rejected (HTTP {e.code}): {msg!r}')
                if e.code in (429, 500, 502, 503, 504):
                    time.sleep(5); continue
            except (RuntimeError, urllib.error.URLError, TimeoutError) as e:
                print(f'  {name} {mdl}: {str(e)[:200]}', flush=True)
                errors.append(f'{mdl}: {str(e)[:200]}')
        if rnd == 0:
            print(f'  {name}: all models busy, waiting 60s', flush=True); time.sleep(60)
    raise RuntimeError(f'{name} failed: ' + ' | '.join(errors))


def openai_compat(prompt, temperature=0.8, timeout=240):
    """Self-hosted OmniRoute gateway (https://github.com/cheaper-inference/OmniRoute, MIT)."""
    return chat('omniroute', prompt, temperature, timeout)


def available():
    """Providers whose base URL / key is set, in order."""
    out = []
    for name, base_env, base_default, key_env, *_ in PROVIDERS:
        if name == 'omniroute' and os.environ.get(base_env):
            out.append(name)
        elif name != 'omniroute' and os.environ.get(key_env):
            out.append(name)
    return out


def llm(prompt, model, backend='auto'):
    """backend: 'auto' (every provider with a key: OmniRoute, Gemini, Groq; then local Ollama),
    one provider name ('gemini', 'groq', 'omniroute'; falls back to the others), or 'ollama'.
    'github' is accepted as 'auto' (GitHub Models was retired in July 2026)."""
    order = [] if backend == 'ollama' else available()
    if backend in ('gemini', 'groq', 'omniroute') and backend in order:
        order.remove(backend); order.insert(0, backend)
    errors = []
    for name in order:
        try:
            return chat(name, prompt)
        except Exception as e:
            errors.append(str(e)[:400])
            print(f'  {str(e)[:400]}; trying next AI', flush=True)
    try:
        return ollama(prompt, model)
    except urllib.error.URLError as e:
        if backend == 'ollama':
            raise
        why = ' | '.join(errors) or 'no AI key set (add GEMINI_API_KEY or GROQ_API_KEY)'
        raise RuntimeError(f'No AI available. {why}. Ollama: not running ({e.reason})') from None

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
    ap.add_argument('--llm', default=os.environ.get('LLM_BACKEND', 'ollama'), help='auto | gemini | groq | omniroute | ollama')
    ap.add_argument('--style', default='photorealistic documentary footage, natural lighting, highly detailed, smooth camera motion')
    a = ap.parse_args()
    p = write_project(a.topic, a.minutes, a.model, a.style, a.engine, a.voice, a.aspect, backend=a.llm)
    os.makedirs(a.out, exist_ok=True)
    path = os.path.join(a.out, slug(p['title']) + '.json')
    json.dump(p, open(path, 'w'), indent=2, ensure_ascii=False)
    print(path)

if __name__ == '__main__':
    main()
