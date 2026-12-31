"""Texts of Reels that are already on our Facebook Pages: print them all, or set new ones. Nothing else changes, nothing is deleted.

  python studio_agent/facebook_text.py dump                               # every Reel's text (changes nothing)
  python studio_agent/facebook_text.py research/seo/fb_texts.json [--dry-run]

File: [{"page": "1", "id": "<Reel id>", "old": "<how the text starts now>", "text": "<the whole new text>"}, ...]
"old" must still be the start of the live text, so a wrong id or a text changed by hand is never overwritten.
"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facebook import GRAPH, FacebookError, _call, description_problems, pages_from_env

PAGES = ('1', '2', '4')                    # Page 3 is stopped
WAITS = (2, 5, 10)


def dump(pages):
    for key in PAGES:
        p, after = pages.get(key), ''
        while p:
            r = _call('GET', f"{GRAPH}/{p['id']}/video_reels", dict(
                {'fields': 'id,description,created_time,length', 'limit': '50', 'access_token': p['token']}, **({'after': after} if after else {})))
            for x in r.get('data', []):
                print('REEL ' + json.dumps({'page': key, 'id': x['id'], 'date': (x.get('created_time') or '')[:10],
                                            'length': x.get('length'), 'text': x.get('description') or ''}))
            after = r.get('paging', {}).get('cursors', {}).get('after') if r.get('paging', {}).get('next') else ''
            if not after:
                break
    return 0


def set_texts(pages, rows, dry):
    bad = 0
    for r in rows:
        key, vid, new = r['page'], r['id'], r['text'].strip()
        p, probs = pages.get(key), description_problems(new)
        if key not in PAGES or not p or probs or not r.get('old'):
            print(f"SKIP {vid}: page {key} {probs}"); bad += 1; continue
        read = lambda: _call('GET', f'{GRAPH}/{vid}', {'fields': 'description,from', 'access_token': p['token']})
        try:
            now = read()
            text = (now.get('description') or '').strip()
            if (now.get('from') or {}).get('id') != p['id']:
                print(f'SKIP {vid}: not on page {key}'); bad += 1; continue
            if text == new:
                print(f'ok   {vid} is done'); continue
            if not text.startswith(r['old'].strip()):
                print(f'SKIP {vid}: the live text is not the one we know: {text[:60]!r}'); bad += 1; continue
            print(f"{'would set' if dry else 'set'} TEXT {vid} (page {key}): {new[:100]!r}")
            if dry:
                continue
            _call('POST', f'{GRAPH}/{vid}', {'description': new, 'access_token': p['token']})
            for wait in WAITS:
                time.sleep(wait)
                ok = (read().get('description') or '').strip() == new
                if ok:
                    break
            print(f"   {'SAVED' if ok else 'NOT SAVED'} {vid}"); bad += not ok
        except FacebookError as e:
            print(f'   FAILED {vid} {e}'); bad += 1
            if bad >= 3:
                print('STOP: three problems'); break
    return bad


if __name__ == '__main__':
    if not sys.argv[1:]:
        raise SystemExit(__doc__)
    P = pages_from_env()
    sys.exit(dump(P) if sys.argv[1] == 'dump' else 1 if set_texts(P, json.load(open(sys.argv[1], encoding='utf-8')), '--dry-run' in sys.argv) else 0)
