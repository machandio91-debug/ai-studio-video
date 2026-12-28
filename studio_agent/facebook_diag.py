"""Read-only: can strangers see a Page's Reels? App state, views, and each Reel opened WITHOUT any login (Facebook's public embed).
Changes nothing, prints no tokens or app ids."""
import json, re, urllib.parse, urllib.request
import facebook as fb

UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 'Accept-Language': 'en-US'}


def get(p, path, fields):
    try:
        return fb._call('GET', f'{fb.GRAPH}/{path}', {'fields': fields, 'access_token': p['token']})
    except Exception as e:
        return {'error': re.sub(r'\d{9,}', '<id>', str(e))[:160]}


def stranger(vid, page_id):
    href = f'https://www.facebook.com/{page_id}/videos/{vid}/'
    u = 'https://www.facebook.com/plugins/video.php?' + urllib.parse.urlencode({'href': href, 'show_text': 'false'})
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25) as r:
            h = r.read().decode('utf-8', 'replace')
    except Exception as e:
        return f'error {type(e).__name__} {getattr(e, "code", "")}'
    m = re.search(r'https:[^"\s]{0,40}video[^"\s]{0,400}?\.mp4', h)
    plays = bool(re.search(r'\.mp4|hd_src|sd_src|playable_url', h))
    gone = bool(re.search(r'unavailable|no longer available|may have been removed|isn.t available', h, re.I))
    return f'plays={plays} real_mp4={bool(m)} unavailable_text={gone} size={len(h)}'


for key, p in sorted(fb.pages_from_env().items()):
    print(f'## page {key}')
    if key == '1':
        for f in ('name', 'privacy_policy_url', 'link', 'category'):
            r = get(p, 'app', f); r.pop('id', None); print('  app', json.dumps(r, ensure_ascii=False))
    print('   control, a Reel that does not exist | no login:', stranger('1188492843563999', p['id']))
    rs = get(p, f"{p['id']}/video_reels", 'id,created_time,views,published').get('data', [])
    new = [r for r in rs if '2026-12-01' < r['created_time'] < '2026-12-25']
    old = [r for r in rs if r['created_time'] < '2026-12-01']
    now = [r for r in rs if r['created_time'] >= '2026-12-25']
    print('   page', {k: v for k, v in get(p, p['id'], 'is_published,verification_status,has_transitioned_to_new_page_experience,error').items() if k != 'id'})
    for tag, group in (('newest', now[:2]), ('app upload', new[:2]), ('older', old[:1])):
        for r in group:
            print('  ', tag, r['created_time'][:10], r['id'], 'views', r.get('views'), '| no login:', stranger(r['id'], p['id']))
