"""
Facebook Pages: find the connected Pages, check their tokens, upload a Reel as a DRAFT.

Secrets (GitHub -> Settings -> Secrets -> Actions), one pair per Page:
  FB_PAGE_ID_1..3      the Page ID (number)
  FB_PAGE_TOKEN_1..3   a Page access token that never expires (from me/accounts with a long-lived user token)
The workflow passes them as env vars (FB_SECRETS JSON also works locally).

  python studio_agent/facebook.py check                       # every Page: name, followers, token expiry, permissions
  python studio_agent/facebook.py upload ready/<name> [--dry-run]
  python studio_agent/facebook.py post|story ready/<name> [--dry-run]   # post.jpg = scheduled photo post, story.jpg = photo story (live at once)
  python studio_agent/facebook.py stats                       # every Page: followers + each Reel's plays/reach/likes -> research/stats/facebook.md

ready/<name>/info.json for Facebook:
  {"facebook_page": "1", "description": "...", "ai_disclosure": false,
   "publish_at": "2026-12-20T14:00:00Z"}     # optional: schedule instead of draft (10 min to 29 days ahead)
Reels are uploaded as DRAFT: the owner reviews, turns on "AI info" if needed, and publishes in Meta Business Suite.
"""
import argparse, json, os, re, sys, urllib.error, urllib.parse, urllib.request, uuid
from datetime import datetime, timezone

GRAPH = 'https://graph.facebook.com/v21.0'
RUPLOAD = 'https://rupload.facebook.com/video-upload/v21.0'
NEEDED = {'pages_show_list', 'pages_manage_posts', 'pages_read_engagement'}
HERE = os.path.dirname(os.path.abspath(__file__))
PAGES_FILE = os.path.join(HERE, 'facebook_pages.json')
STATS_FILE = os.path.join(HERE, '..', 'research', 'stats', 'facebook.md')
# Reel insights (need read_insights; if missing, plays/reach show '-' and the reason is printed)
# each value: metric names to try in order (Facebook renames them now and then)
REEL_METRICS = {'plays': ['blue_reels_play_count', 'fb_reels_total_plays'],
                'reach': ['post_impressions_unique', 'post_video_reach'],
                'avg_ms': ['post_video_avg_time_watched']}


class FacebookError(Exception):
    pass


def pages_from_env(env=None):
    """{KEY: {'id': ..., 'token': ...}} from FB_SECRETS (JSON) and/or plain FB_PAGE_* env vars."""
    env = dict(os.environ if env is None else env)
    try:
        env.update(json.loads(env.get('FB_SECRETS') or '{}'))
    except ValueError:
        pass
    pages = {}
    for k, v in env.items():
        m = re.fullmatch(r'FB_PAGE_(ID|TOKEN)_([A-Z0-9_]+)', k)
        if m and v:
            pages.setdefault(m.group(2), {})[m.group(1).lower()] = v.strip()
    if env.get('FB_PAGE_ID') and env.get('FB_PAGE_TOKEN'):  # single-Page names
        pages.setdefault('MAIN', {'id': env['FB_PAGE_ID'].strip(), 'token': env['FB_PAGE_TOKEN'].strip()})
    return pages


def _call(method, url, params=None, data=None, headers=None):
    if params:
        url += ('&' if '?' in url else '?') + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, data=data, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8', 'replace')
        try:
            msg = json.loads(body)['error']['message']
        except Exception:
            msg = body[:300]
        raise FacebookError(f'HTTP {e.code}: {msg}') from None


def check_page(key, p):
    """Return a dict describing one Page; never prints the token."""
    out = {'key': key, 'ok': False}
    if not p.get('id') or not p.get('token'):
        out['problem'] = 'missing ' + ('FB_PAGE_TOKEN_' if p.get('id') else 'FB_PAGE_ID_') + key
        return out
    try:
        info = _call('GET', f"{GRAPH}/{p['id']}", {'fields': 'id,name,followers_count,fan_count,link',
                                                   'access_token': p['token']})
        dbg = _call('GET', f'{GRAPH}/debug_token', {'input_token': p['token'], 'access_token': p['token']})['data']
    except FacebookError as e:
        out['problem'] = str(e)
        return out
    exp = dbg.get('expires_at', 0)
    scopes = set(dbg.get('scopes', []))
    out.update(name=info.get('name', ''), page_id=info.get('id'), link=info.get('link', ''),
               followers=info.get('followers_count', info.get('fan_count', '?')),
               token_type=dbg.get('type', '?'),
               expires='never' if not exp else datetime.fromtimestamp(exp, timezone.utc).strftime('%Y-%m-%d'),
               missing_scopes=sorted(NEEDED - scopes))
    problems = []
    if dbg.get('type') != 'PAGE':
        problems.append(f"token type is {dbg.get('type')}, need a PAGE token (from me/accounts)")
    if str(dbg.get('profile_id', p['id'])) != str(p['id']):
        problems.append('token belongs to a different Page than the ID')
    if exp:
        problems.append(f'token expires {out["expires"]} (use the long-lived user token, then me/accounts)')
    if out['missing_scopes']:
        problems.append('missing permissions: ' + ', '.join(out['missing_scopes']))
    out['problem'] = '; '.join(problems)
    out['ok'] = not problems
    return out


def check_all(pages=None, write=True):
    pages = pages_from_env() if pages is None else pages
    if not pages:
        print('No Facebook secrets found (FB_PAGE_ID_<KEY> + FB_PAGE_TOKEN_<KEY>).')
        return []
    rows = [check_page(k, p) for k, p in sorted(pages.items())]
    lines = ['| Key | Page | Followers | Token expires | Status |', '|---|---|---|---|---|']
    for r in rows:
        lines.append(f"| {r['key']} | {r.get('name', '-')} | {r.get('followers', '-')} | {r.get('expires', '-')} | "
                     f"{'OK' if r['ok'] else 'PROBLEM: ' + r['problem']} |")
    table = '\n'.join(lines)
    print(table)
    step = os.environ.get('GITHUB_STEP_SUMMARY')
    if step:
        open(step, 'a', encoding='utf-8').write('## Facebook Pages\n\n' + table + '\n')
    if write:
        old = json.load(open(PAGES_FILE, encoding='utf-8')) if os.path.exists(PAGES_FILE) else {}
        cfg = {r['key']: {**old.get(r['key'], {}), 'name': r.get('name', ''), 'link': r.get('link', '')}
               for r in rows if r.get('name')}  # keep extra keys such as voice_clone
        if cfg:
            json.dump(cfg, open(PAGES_FILE, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
            open(PAGES_FILE, 'a').write('\n')
    return rows


def upload_reel(page_id, token, video, description, state='DRAFT', publish_ts=None, ai=False):
    """Reels API: start -> upload bytes -> finish. Returns the video id.
    state SCHEDULED needs publish_ts (unix seconds, 10 min to 29 days ahead).
    ai=True asks Meta to show the "AI info" label (is_ai_generated). If the API refuses that
    field, the Reel is still finished without it and upload_reel.ai_label is False."""
    start = _call('POST', f'{GRAPH}/{page_id}/video_reels', {'upload_phase': 'start', 'access_token': token})
    vid = start['video_id']
    size = os.path.getsize(video)
    with open(video, 'rb') as f:
        _call('POST', f'{RUPLOAD}/{vid}', data=f.read(),
              headers={'Authorization': f'OAuth {token}', 'offset': '0', 'file_size': str(size)})
    fin = {'upload_phase': 'finish', 'video_id': vid, 'video_state': state,
           'description': description, 'access_token': token}
    if state == 'SCHEDULED':
        fin['scheduled_publish_time'] = str(int(publish_ts))
    upload_reel.ai_label = False
    if ai:
        try:
            _call('POST', f'{GRAPH}/{page_id}/video_reels', {**fin, 'is_ai_generated': 'true'})
            upload_reel.ai_label = True
            return vid
        except FacebookError as e:
            if 'HTTP 400' not in str(e):
                raise
            print(f'note: Facebook did not accept the AI label field ({e}); finishing without it')
    _call('POST', f'{GRAPH}/{page_id}/video_reels', fin)
    return vid


def publish_time(value, now=None):
    """'2026-12-20T14:00:00Z' -> unix seconds; must be 10 minutes to 29 days from now."""
    ts = datetime.strptime(value, '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=timezone.utc).timestamp()
    now = datetime.now(timezone.utc).timestamp() if now is None else now
    if not (now + 600 <= ts <= now + 29 * 86400):
        raise SystemExit(f'publish_at {value} must be between 10 minutes and 29 days from now')
    return ts


def description_problems(text):
    out = []
    if not text.strip():
        out.append('empty description')
    if len(re.findall(r'#\w+', text)) > 3:
        out.append('more than 3 hashtags')
    return out


BROAD_TAGS = {'space', 'science', 'nature', 'wildlife', 'animals', 'birds', 'planets', 'health', 'fitness', 'facts', 'reels', 'viral'}


def search_problems(info):
    """New Reels (owner, 31 Dec 2026): the first line says what people type in Facebook search."""
    want = re.findall(r"[a-z0-9']+", str(info.get('search') or '').lower())
    start = set(re.findall(r"[a-z0-9']+", info.get('description', '')[:125].lower().replace('\u2019', "'")))
    if not 2 <= len(want) <= 6:
        return ['info.json needs "search": the 2 to 6 words people type to find this Reel']
    missing = [w for w in want if w not in start]
    out = [f'description: the first 125 characters must say what people search for, missing: {", ".join(missing)}'] if missing else []
    tags = re.findall(r'#(\w+)', info.get('description', '').lower())
    if not set(tags) - BROAD_TAGS:
        out.append('hashtags: at least one must name the subject (like #crows), not only #science or #nature')
    return out


def upload_folder(folder, dry_run=False):
    info = json.load(open(os.path.join(folder, 'info.json'), encoding='utf-8'))
    key = str(info.get('facebook_page', '')).upper()
    pages = pages_from_env()
    if key not in pages:
        raise SystemExit(f'unknown facebook_page {key!r}; secrets found for: {sorted(pages) or "none"}')
    video = os.path.join(folder, 'video.mp4')
    if not os.path.exists(video):
        raise SystemExit(f'missing {video}')
    desc = info.get('description', '')
    probs = description_problems(desc)
    if probs:
        raise SystemExit('refusing upload: ' + '; '.join(probs))
    page = check_page(key, pages[key])
    if not page['ok']:
        raise SystemExit(f"Page {key} not ready: {page['problem']}")
    print(f"page: {page['name']} ({key})\nsize: {os.path.getsize(video) / 1e6:.1f} MB")
    ts = publish_time(info['publish_at']) if info.get('publish_at') else None
    if ts:
        print(f"scheduled for {info['publish_at']} (UTC)")
    if info.get('replaces'):
        print(f"after upload, will delete older upload {info['replaces']}")
    if dry_run:
        print('dry run: nothing uploaded'); return
    if ts:
        vid = upload_reel(pages[key]['id'], pages[key]['token'], video, desc, 'SCHEDULED', ts, ai=bool(info.get('ai_disclosure')))
        print(f"uploaded and SCHEDULED for {info['publish_at']} UTC, video id {vid}. "
              'You can change or cancel it in Meta Business Suite -> Content -> Scheduled.')
    else:
        vid = upload_reel(pages[key]['id'], pages[key]['token'], video, desc, ai=bool(info.get('ai_disclosure')))
        print(f'uploaded as DRAFT, video id {vid}. Review and publish in Meta Business Suite -> Content.')
    old = str(info.get('replaces', '')).strip()
    if old and old != vid:
        _call('DELETE', f'{GRAPH}/{old}', {'access_token': pages[key]['token']})
        print(f'removed the older upload {old} (replaced by {vid})')
    if info.get('ai_disclosure'):
        if upload_reel.ai_label:
            print('AI label sent with the upload (is_ai_generated=true). Check once in Meta Business Suite that "AI info" shows.')
        else:
            print('REMINDER: turn on "AI info" for this Reel before publishing.')


def upload_photo(page_id, token, image, fields):
    """POST a local image to /{page}/photos (multipart). Returns the API answer (id, maybe post_id)."""
    b = uuid.uuid4().hex
    kind = 'image/png' if image.lower().endswith('.png') else 'image/jpeg'
    body = b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
                    for k, v in {**fields, 'access_token': token}.items())
    with open(image, 'rb') as f:
        body += (f'--{b}\r\nContent-Disposition: form-data; name="source"; filename="{os.path.basename(image)}"\r\n'
                 f'Content-Type: {kind}\r\n\r\n').encode() + f.read() + f'\r\n--{b}--\r\n'.encode()
    return _call('POST', f'{GRAPH}/{page_id}/photos', data=body,
                 headers={'Content-Type': f'multipart/form-data; boundary={b}'})


def social_folder(folder, kind, dry_run=False):
    """kind 'post': post.jpg + info["post"] {"text", "publish_at"} -> SCHEDULED photo post.
    kind 'story': story.jpg -> photo story, LIVE at once (the API cannot schedule stories)."""
    info = json.load(open(os.path.join(folder, 'info.json'), encoding='utf-8'))
    key = str(info.get('facebook_page', '')).upper()
    pages = pages_from_env()
    if key not in pages:
        raise SystemExit(f'unknown facebook_page {key!r}')
    image = os.path.join(folder, f'{kind}.jpg')
    if not os.path.exists(image):
        raise SystemExit(f'missing {image}')
    text, ts = '', None
    if kind == 'post':
        post = info.get('post') or {}
        text = post.get('text', '')
        probs = description_problems(text)
        if probs:
            raise SystemExit('refusing post: ' + '; '.join(probs))
        ts = publish_time(post['publish_at'])
    page = check_page(key, pages[key])
    if not page['ok']:
        raise SystemExit(f"Page {key} not ready: {page['problem']}")
    pid, token = pages[key]['id'], pages[key]['token']
    print(f"page: {page['name']} ({key})\n{kind}: {image}" + (f" for {info['post']['publish_at']} UTC" if ts else ', live at once'))
    if dry_run:
        print('dry run: nothing uploaded'); return
    if kind == 'post':
        r = upload_photo(pid, token, image, {'message': text, 'published': 'false', 'scheduled_publish_time': int(ts)})
        print(f"photo post SCHEDULED for {info['post']['publish_at']} UTC, id {r.get('post_id') or r['id']}")
    else:
        photo = upload_photo(pid, token, image, {'published': 'false'})['id']
        r = _call('POST', f'{GRAPH}/{pid}/photo_stories', {'photo_id': photo, 'access_token': token})
        print(f"story LIVE for 24 hours: success={r.get('success')}, id {r.get('post_id')}")


def _count(obj, edge):
    try:
        return int(obj[edge]['summary']['total_count'])
    except (KeyError, TypeError, ValueError):
        return None


def reel_insights(vid, token):
    """{plays, reach, avg_ms} for one Reel, trying each metric name on its own. Returns (values, last problem)."""
    out, problem = {}, None
    for field, names in REEL_METRICS.items():
        for name in names:
            try:
                data = _call('GET', f'{GRAPH}/{vid}/video_insights',
                             {'metric': name, 'access_token': token}).get('data', [])
            except FacebookError as e:
                problem = f'{name}: {e}'
                continue
            if data:
                out[field] = (data[0].get('values') or [{}])[0].get('value')
                break
    return out, problem


def page_stats(key, p, limit=25):
    page = _call('GET', f"{GRAPH}/{p['id']}", {'fields': 'name,followers_count,fan_count,link',
                                              'access_token': p['token']})
    reels = _call('GET', f"{GRAPH}/{p['id']}/video_reels", {
        'fields': 'id,description,created_time,permalink_url,length,likes.summary(true).limit(0),'
                  'comments.summary(true).limit(0)',
        'limit': str(limit), 'access_token': p['token']}).get('data', [])
    rows, problem = [], None
    for r in reels:
        ins, err = reel_insights(r['id'], p['token'])
        problem = problem or err
        rows.append({
            'id': r['id'], 'date': (r.get('created_time') or '')[:10],
            'topic': re.sub(r'\s+', ' ', (r.get('description') or '').split('\n')[0])[:70],
            'plays': ins.get('plays'), 'reach': ins.get('reach'),
            'avg_watch_s': round(ins['avg_ms'] / 1000, 1) if isinstance(ins.get('avg_ms'), (int, float)) else None,
            'length_s': round(float(r['length']), 1) if r.get('length') else None,
            'likes': _count(r, 'likes'), 'comments': _count(r, 'comments'),
            'link': ('https://www.facebook.com' + r['permalink_url']) if str(r.get('permalink_url', '')).startswith('/')
                    else r.get('permalink_url', ''),
        })
    if rows and problem and all(x['plays'] is None for x in rows):
        problem = ('Facebook gave no plays/reach (' + problem[:140] + ')'
                   + ('; the token may need the read_insights permission' if 'ermission' in problem else ''))
    else:
        problem = None
    return {'key': key, 'name': (page.get('name') or '').strip(), 'followers': page.get('followers_count'),
            'likes': page.get('fan_count'), 'link': page.get('link', ''), 'reels': rows, 'problem': problem}


def _v(x):
    return '-' if x is None else str(x)


def stats_markdown(results, today=None):
    today = today or datetime.now(timezone.utc).strftime('%Y-%m-%d')
    out = [f'# Facebook Pages stats ({today} UTC)', '',
           'Plays = Reel plays, Reach = people reached, Avg watch = seconds watched on average (vs Reel length).',
           'Use it when picking the next topics: more of what is watched longest, less of what is skipped.', '']
    for p in results:
        if p.get('error'):
            out += [f"## Page {p['key']}", '', f"Could not read this Page: {p['error']}", '']
            continue
        link = f" | [Page]({p['link']})" if p.get('link') else ''
        out += [f"## {p['name']} (Page {p['key']})", '',
                f"Followers: {_v(p['followers'])} | Page likes: {_v(p['likes'])}{link}", '']
        if p.get('problem'):
            out += [f"Note: {p['problem']}", '']
        if not p['reels']:
            out += ['No published Reels yet.', '']
            continue
        out += ['| Date | Reel | Plays | Reach | Avg watch / length (s) | Likes | Comments |',
                '|---|---|---|---|---|---|---|']
        for r in p['reels']:
            topic = r['topic'].replace('|', '/') or r['id']
            name = f"[{topic}]({r['link']})" if r['link'] else topic
            out.append(f"| {r['date']} | {name} | {_v(r['plays'])} | {_v(r['reach'])} | "
                       f"{_v(r['avg_watch_s'])} / {_v(r['length_s'])} | {_v(r['likes'])} | {_v(r['comments'])} |")
        out.append('')
    return '\n'.join(out)


def stats_all(pages=None, path=STATS_FILE):
    pages = pages if pages is not None else pages_from_env()
    results = []
    for key in sorted(pages):
        try:
            results.append(page_stats(key, pages[key]))
        except FacebookError as e:
            results.append({'key': key, 'error': str(e)})
    md = stats_markdown(results)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(md + '\n')
    print(md)
    summ = os.environ.get('GITHUB_STEP_SUMMARY')
    if summ:
        with open(summ, 'a', encoding='utf-8') as f:
            f.write(md + '\n')
    return results


def main(argv=None):
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    sub.add_parser('check')
    sub.add_parser('stats')
    up = sub.add_parser('upload')
    up.add_argument('folder')
    up.add_argument('--dry-run', action='store_true')
    for kind in ('post', 'story'):
        x = sub.add_parser(kind)
        x.add_argument('folder')
        x.add_argument('--dry-run', action='store_true')
    a = ap.parse_args(argv)
    if a.cmd == 'check':
        rows = check_all()
        return 0 if rows and all(r['ok'] for r in rows) else 1
    if a.cmd == 'stats':
        res = stats_all()
        return 0 if res and not all(r.get('error') for r in res) else 1
    if a.cmd in ('post', 'story'):
        social_folder(a.folder, a.cmd, a.dry_run)
        return 0
    upload_folder(a.folder, a.dry_run)
    return 0


if __name__ == '__main__':
    sys.exit(main())
