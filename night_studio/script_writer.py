#!/usr/bin/env python3
"""
Turn a topic into a project.json (script + shot prompts) with a FREE local LLM via Ollama.

  python script_writer.py "Why your savings lose value" --minutes 6 --out projects/
Requires: an Ollama server running (ollama serve) with a model pulled (default qwen2.5:7b).
"""
import argparse, json, os, re, sys, time, urllib.request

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

def write_project(topic, minutes, model, style, engine, voice, aspect, tries=4):
    target = int(minutes * 140)
    nscenes = max(4, round(minutes * 1.3))
    prompt = (f"Topic: {topic}\nWrite a {minutes}-minute video (about {target} words of narration total) "
              f"in {nscenes} scenes, each scene 2 to 4 shots.\n{SCHEMA}")
    last = None
    for k in range(tries):
        try:
            raw = ollama(prompt + (f"\nYour previous answer was rejected: {last}. Fix it." if last else ''), model)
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
    ap.add_argument('--style', default='photorealistic documentary footage, natural lighting, highly detailed, smooth camera motion')
    a = ap.parse_args()
    p = write_project(a.topic, a.minutes, a.model, a.style, a.engine, a.voice, a.aspect)
    os.makedirs(a.out, exist_ok=True)
    path = os.path.join(a.out, slug(p['title']) + '.json')
    json.dump(p, open(path, 'w'), indent=2, ensure_ascii=False)
    print(path)

if __name__ == '__main__':
    main()
