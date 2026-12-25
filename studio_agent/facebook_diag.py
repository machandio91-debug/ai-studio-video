"""Read-only: why does a Page get no views? Page state + publishing state of its Reels. Changes nothing, prints no tokens."""
import json
import facebook as fb


def get(p, path, fields):
    try:
        return fb._call('GET', f'{fb.GRAPH}/{path}', {'fields': fields, 'access_token': p['token']})
    except Exception as e:
        return {'error': str(e)[:160]}


for key, p in sorted(fb.pages_from_env().items()):
    print(f'## page {key}')
    for f in ('name,is_published,followers_count,fan_count,category', 'verification_status', 'has_transitioned_to_new_page_experience',
              'about,description,website', 'picture{is_silhouette},cover{id}', 'age_restrictions,country_restrictions', 'created_time', 'username'):
        r = get(p, p['id'], f); r.pop('id', None); print('  ', json.dumps(r, ensure_ascii=False)[:300])
    rs = get(p, f"{p['id']}/video_reels", 'id,created_time,published,status,privacy,views,post_id,length')
    for r in rs.get('data', [])[:9]:
        print('  reel', json.dumps(r, ensure_ascii=False)[:700])
    if 'error' in rs: print('  ', rs)
    v = [r for r in rs.get('data', []) if r.get('created_time', '') < '2026-12-25']
    for r in v[:2]:
        for f in ('content_tags,custom_labels,is_crosspost_video,live_status,embeddable', 'title,description,universal_video_id', 'copyright_monitoring_status', 'is_ai_generated'):
            print('    ', r['id'], json.dumps(get(p, r['id'], f), ensure_ascii=False)[:260])
        if r.get('post_id'):
            print('    post', json.dumps(get(p, f"{p['id']}_{r['post_id'].split('_')[-1]}", 'is_published,is_hidden,is_expired,privacy,status_type,targeting,feed_targeting,shares'), ensure_ascii=False)[:400])
