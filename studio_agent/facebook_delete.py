"""Delete exactly the Reels named in a JSON file, only on the owner's explicit yes for that list. It cannot be undone.
Every Reel is checked first (on that Page, from November 2026, its kept twin exists with the same text and length) and saved to
fb_backup/; one failed check stops the whole run before anything is deleted.
  FB_* env set, then: python studio_agent/facebook_delete.py <list.json> [--dry-run]"""
import json, os, sys, urllib.request
import facebook as fb


def reels(p):
    out, after = {}, {}
    while True:
        r = fb._call('GET', f"{fb.GRAPH}/{p['id']}/video_reels", {'fields': 'id,created_time,description,length,views,source', 'limit': '50',
                                                                 'access_token': p['token'], **after})
        out.update({x['id']: x for x in r.get('data', [])})
        if not r.get('paging', {}).get('next'):
            return out
        after = {'after': r['paging']['cursors']['after']}


def main(path, dry):
    todo = json.load(open(path, encoding='utf-8'))['reels']
    pages = fb.pages_from_env()
    have = {k: reels(pages[k]) for k in sorted({r['page'] for r in todo})}
    gone = {r['id'] for r in todo}
    assert len(gone) == len(todo), 'an id is listed twice'
    os.makedirs('fb_backup', exist_ok=True)
    bad = 0
    for r in todo:
        x, note = have[r['page']].get(r['id']), 'ok'
        if not x:
            note = 'NOT on this Page'
        elif not '2026-11-01' <= x['created_time'][:10] < '2026-12-01':
            note = 'NOT from November'
        elif r.get('keep'):
            t = have[r['page']].get(r['keep'])
            if not t or r['keep'] in gone or (t.get('description') or '').split() != (x.get('description') or '').split() or abs(float(t['length']) - float(x['length'])) > .1:
                note = 'TWIN does not match'
            if t:
                print('TWIN', json.dumps([[v['id'], v['length'], v.get('description')] for v in (x, t)], ensure_ascii=False))
                with urllib.request.urlopen(t['source'], timeout=60) as u, open(f"fb_backup/twin_{t['id']}.mp4", 'wb') as o:
                    o.write(u.read())
        if note == 'ok':
            f = f"fb_backup/page{r['page']}_{r['id']}.mp4"
            with urllib.request.urlopen(x['source'], timeout=60) as u, open(f, 'wb') as o:
                o.write(u.read())
            if os.path.getsize(f) < 100_000:
                note = 'NO backup copy'
        bad += note != 'ok'
        print('CHECK', r['page'], r['id'], note, '|', (x or {}).get('created_time', '')[:10], (x or {}).get('views'), 'views |', r['why'])
    if bad:
        sys.exit('STOP: nothing deleted')
    if dry:
        return print('DRY RUN: nothing deleted')
    for r in todo:
        try:
            print('DELETE', r['id'], fb._call('DELETE', f"{fb.GRAPH}/{r['id']}?access_token={pages[r['page']]['token']}"))
        except Exception as e:
            print('DELETE FAILED', r['id'], str(e).replace(pages[r['page']]['token'], '***')[:200])
    for k in have:
        now = reels(pages[k])
        print('AFTER page', k, len(have[k]), '->', len(now), '| still there:', [i for i in gone if i in now],
              '| lost by mistake:', [i for i in have[k] if i not in now and i not in gone])


if __name__ == '__main__':
    main(sys.argv[1], '--dry-run' in sys.argv)
