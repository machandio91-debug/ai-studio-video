"""
Free real stock footage for Night Studio: Pexels + Pixabay video APIs.
Keys come from env vars PEXELS_API_KEY and PIXABAY_API_KEY (free at pexels.com/api and pixabay.com/api/docs).
Both licenses allow free use in YouTube videos without payment; we still save a credits list per video.
"""
import json, os, re, shutil, urllib.parse, urllib.request

UA = {'User-Agent': 'NightStudio/1.0 (+video pipeline)'}
CAMERA = {'aerial', 'drone', 'shot', 'close', 'closeup', 'up', 'wide', 'slow', 'motion', 'dolly', 'pan', 'panning', 'tracking',
          'camera', 'macro', 'cinematic', 'footage', 'photorealistic', 'realistic', 'detailed', 'lighting', 'light', 'soft',
          'golden', 'hour', 'shallow', 'depth', 'field', 'focus', '4k', 'hd', 'view', 'angle', 'low', 'high', 'smooth', 'scene'}
STOP = {'a', 'an', 'the', 'of', 'on', 'in', 'into', 'with', 'and', 'or', 'at', 'to', 'from', 'over', 'under', 'by', 'for',
        'its', 'their', 'his', 'her', 'is', 'are', 'being', 'very', 'some', 'while', 'between', 'across', 'onto', 'as'}

def simple_query(prompt, n=4):
    words = re.findall(r"[a-zA-Z]+", prompt.lower())
    keep = [w for w in words if w not in STOP and w not in CAMERA and len(w) > 2]
    return ' '.join(keep[:n]) or 'nature'

class StockSource:
    def __init__(self, aspect='16:9', min_duration=4, log=print):
        self.pexels_key = os.environ.get('PEXELS_API_KEY', '').strip()
        self.pixabay_key = os.environ.get('PIXABAY_API_KEY', '').strip()
        self.pexels_url = os.environ.get('PEXELS_API_URL', 'https://api.pexels.com/videos/search')
        self.pixabay_url = os.environ.get('PIXABAY_API_URL', 'https://pixabay.com/api/videos/')
        self.portrait = aspect == '9:16'
        self.min_duration = min_duration
        self.used = set(); self.credits = []; self.log = log

    def available(self):
        return bool(self.pexels_key or self.pixabay_key)

    def _json(self, url, headers=None):
        req = urllib.request.Request(url, headers={**UA, **(headers or {})})
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())

    def _pexels(self, q):
        if not self.pexels_key: return None
        params = {'query': q, 'per_page': 15, 'orientation': 'portrait' if self.portrait else 'landscape'}
        data = self._json(self.pexels_url + '?' + urllib.parse.urlencode(params), {'Authorization': self.pexels_key})
        for v in data.get('videos', []):
            vid = f"pexels:{v.get('id')}"
            if vid in self.used or (v.get('duration') or 0) < self.min_duration: continue
            files = [f for f in v.get('video_files', []) if f.get('link') and (f.get('file_type') or 'video/mp4') == 'video/mp4' and f.get('width')]
            if not files: continue
            target = 1080 if self.portrait else 1920
            files.sort(key=lambda f: (abs((f['width'] if not self.portrait else f['height'] or 0) - target)))
            user = (v.get('user') or {})
            return files[0]['link'], {'id': vid, 'source': 'Pexels', 'page': v.get('url', ''), 'author': user.get('name', ''), 'query': q}
        return None

    def _pixabay(self, q):
        if not self.pixabay_key: return None
        params = {'key': self.pixabay_key, 'q': q, 'per_page': 20, 'safesearch': 'true', 'video_type': 'film'}
        data = self._json(self.pixabay_url + '?' + urllib.parse.urlencode(params))
        for h in data.get('hits', []):
            vid = f"pixabay:{h.get('id')}"
            if vid in self.used or (h.get('duration') or 0) < self.min_duration: continue
            vids = h.get('videos', {})
            for size in ('large', 'medium', 'small'):
                f = vids.get(size) or {}
                if not f.get('url') or not f.get('width'): continue
                if self.portrait != (f['height'] > f['width']): continue
                return f['url'], {'id': vid, 'source': 'Pixabay', 'page': h.get('pageURL', ''), 'author': h.get('user', ''), 'query': q}
        return None

    def find_and_download(self, prompt, out_path, query=None, fallback=None):
        """Try a few queries across both sources. Returns credit dict or None."""
        tries = [q for q in [query, simple_query(prompt, 4), simple_query(prompt, 2), fallback] if q]
        seen = set()
        for q in tries:
            if q in seen: continue
            seen.add(q)
            for fn in (self._pexels, self._pixabay):
                try:
                    hit = fn(q)
                except Exception as e:
                    self.log(f'   stock search error ({fn.__name__[1:]}): {str(e)[:120]}'); hit = None
                if not hit: continue
                url, credit = hit
                tmp = out_path + '.part'
                try:
                    req = urllib.request.Request(url, headers=UA)
                    with urllib.request.urlopen(req, timeout=120) as r, open(tmp, 'wb') as f:
                        shutil.copyfileobj(r, f)
                    os.replace(tmp, out_path)
                except Exception as e:
                    self.log(f'   download failed: {str(e)[:120]}')
                    if os.path.exists(tmp): os.remove(tmp)
                    continue
                self.used.add(credit['id']); self.credits.append(credit)
                return credit
        return None
