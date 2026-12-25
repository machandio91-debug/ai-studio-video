"""Read-only: followers and the views of every Reel on each Page, as JSON lines (for the owner's Google Sheet)."""
import json
import facebook as fb

for key, p in sorted(fb.pages_from_env().items()):
    get = lambda path, **q: fb._call('GET', f'{fb.GRAPH}/{path}', {**q, 'access_token': p['token']})
    print('VIEWS', json.dumps({'page': key, 'followers': get(p['id'], fields='followers_count').get('followers_count')}))
    after = {}
    while True:
        r = get(f"{p['id']}/video_reels", fields='id,created_time,views,published,description,length', limit='50', **after)
        for x in r.get('data', []):
            text = ' '.join((x.get('description') or '').split())[:90]
            print('VIEWS', json.dumps({'page': key, 'id': x['id'], 'date': x['created_time'][:10], 'views': x.get('views'),
                                       'public': x.get('published'), 's': round(float(x.get('length') or 0)), 'text': text}, ensure_ascii=False))
        cur = r.get('paging', {})
        if not cur.get('next'):
            break
        after = {'after': cur['cursors']['after']}
