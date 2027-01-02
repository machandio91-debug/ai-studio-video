"""Look after a YouTube channel: list every upload, make look-alike videos private, change the About text.
Nothing is ever deleted. Every change is written in a JSON file in the repo first.

  python studio_agent/channel_care.py list                       # every upload of every channel (changes nothing)
  python studio_agent/channel_care.py dump                       # title, description and tags of public + scheduled videos (changes nothing)
  python studio_agent/channel_care.py research/risk/care_X.json [--dry-run]

File: [{"channel": "scalescope", "why": "...", "private": ["<video id>", ...], "about": "<new About text>",
        "covers": {"<video id>": "<jpg in the repo>"},
        "seo": [{"id": "<video id>", "playlist": "<name in channels.json>", "srt": "<subtitles file in the repo>"}, ...],
        "meta": [{"id": "<video id>", "first": "<sentence in front>" or "lead": "<new first paragraph>", "tags": [...],
                  "cut": ["<words to drop>"], "link": "<our playlist>"}, ...],
        "descriptions": {"replace": [["<old words>", "<new words>"], ...], "hashtags": 3}}]
"seo" = playlist + subtitles for videos that are already up (public or scheduled). Run it again any time: what is there is skipped.
YouTube allows 10,000 points a day for all channels together and one subtitles file costs about 450, so one run adds at most
MAX_CAPTIONS files (all jobs together); run it again the next day for the rest.
"meta" = search words for videos that are up: only the first paragraph, the "cut" words and the tags change (50 points a video).
What is done already is skipped, so run it again after a quota stop.
"category": "28" = that category on every upload of the channel (28 = Science & Technology).
"ai_label": true = YouTube's "altered or synthetic content" answer set to Yes on every upload of that channel (50 points a video);
privacy and schedule stay. Only for a new job: YouTube never shows the flag later, so a second run sets it again.
"private" also stops a schedule. "about" keeps the name, keywords, country and banner as they are.
"descriptions" goes over every public or scheduled video: swaps the words, keeps at most N hashtags and drops #shorts.
Title, tags, category, privacy and schedule stay.
"""
import json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content_rules
from channel_stats import _get, channels_to_check, dur_text, privacy_text
from youtube import YouTube, YouTubeError, API, _req

WAITS = (2, 5, 10)
MAX_CAPTIONS = 8
READ_ONLY = ('uploadStatus', 'failureReason', 'rejectionReason', 'madeForKids')


def client(ch):
    yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'), os.environ.get(ch['token_secret']))
    yt.verify_channel(ch.get('expected_channel_id', ''), ch['handle'])
    return yt


def put(yt, part, body):
    kind = part.split(':')[0]
    code, _, raw = _req('PUT', f'{API}/{kind}?part={part.split(":")[1]}', json.dumps(body).encode(),
                        yt._auth({'Content-Type': 'application/json'}))
    if code != 200:
        raise YouTubeError(f'{kind} update failed (HTTP {code}): {raw[:300]!r}')


def uploads(yt):
    ch = _get(yt, 'channels?part=contentDetails&mine=true')['items'][0]
    pl, page, ids = ch['contentDetails']['relatedPlaylists']['uploads'], '', []
    while True:
        r = _get(yt, f'playlistItems?part=contentDetails&maxResults=50&playlistId={pl}' + (f'&pageToken={page}' if page else ''))
        ids += [i['contentDetails']['videoId'] for i in r.get('items', [])]
        page = r.get('nextPageToken')
        if not page:
            break
    out = []
    for i in range(0, len(ids), 50):
        out += _get(yt, 'videos?part=snippet,status,statistics,contentDetails&id=' + ','.join(ids[i:i + 50]))['items']
    return out


def private_body(video):
    st = {k: v for k, v in video['status'].items() if k not in READ_ONLY}
    st.pop('publishAt', None)
    st['privacyStatus'] = 'private'
    return {'id': video['id'], 'status': st}


def about_body(ch, text):
    b = json.loads(json.dumps(ch['brandingSettings']))
    b.setdefault('channel', {})['description'] = text
    return {'id': ch['id'], 'brandingSettings': b}


def make_private(yt, ids, own_id, dry):
    bad = 0
    for vid in ids:
        items = _get(yt, f'videos?part=snippet,status,statistics&id={vid}')['items']
        if not items or items[0]['snippet']['channelId'] != own_id:
            print(f'SKIP {vid}: not on this channel'); bad += 1; continue
        v = items[0]
        now = privacy_text(v['status'])
        print(f"{'would make' if dry else 'make'} private: {vid} ({now}, {v['statistics'].get('viewCount', 0)} views) {v['snippet']['title']}")
        if dry or now == 'private':
            continue
        put(yt, 'videos:status', private_body(v))
        for wait in WAITS:      # YouTube shows the old state for a moment after a change
            time.sleep(wait)
            after = _get(yt, f'videos?part=status&id={vid}')['items'][0]['status']
            ok = after['privacyStatus'] == 'private' and not after.get('publishAt')
            if ok:
                break
        print('   now:', privacy_text(after)); bad += not ok
    return bad


def set_covers(yt, covers, own_id, dry):
    """New thumbnail for videos that are already on YouTube. Checks every video and file before the first change."""
    jobs, bad = [], 0
    for vid, path in covers.items():
        items = _get(yt, f'videos?part=snippet,status&id={vid}')['items']
        if not items or items[0]['snippet']['channelId'] != own_id:
            print(f'SKIP {vid}: not on this channel'); bad += 1; continue
        if not os.path.exists(path) or os.path.getsize(path) > 2_000_000 or open(path, 'rb').read(2) != b'\xff\xd8':
            print(f'SKIP {vid}: {path} is missing, over 2 MB or not a jpg'); bad += 1; continue
        jobs.append((vid, path))
        print(f"{'would set' if dry else 'set'} cover: {vid} ({privacy_text(items[0]['status'])}) {items[0]['snippet']['title']} <- {path}")
    if dry or bad:
        return bad
    for vid, path in jobs:
        ok = yt.set_thumbnail(vid, path)
        print(f"   COVER {'SAVED' if ok else 'FAILED'} {vid}"); bad += not ok
    return bad


def add_seo(yt, rows, lists, own_id, dry, left):
    """Playlist + subtitles for videos that are already up. left = [how many subtitle files this run may still send]."""
    ids, vids, bad, wait = [r['id'] for r in rows], {}, 0, 0
    for i in range(0, len(ids), 50):
        for v in _get(yt, 'videos?part=snippet,status,contentDetails&id=' + ','.join(ids[i:i + 50]))['items']:
            vids[v['id']] = v
    for r in rows:
        v = vids.get(r['id'])
        if not v or v['snippet']['channelId'] != own_id:
            print(f"SKIP {r['id']}: not on this channel"); bad += 1; continue
        if v['status']['privacyStatus'] != 'public' and not v['status'].get('publishAt'):
            print(f"SKIP {r['id']}: {privacy_text(v['status'])}"); continue
        name, path = r.get('playlist'), r.get('srt')
        if name and name not in lists or path and not os.path.exists(path):
            print(f"SKIP {r['id']}: unknown playlist {name!r} or missing file {path}"); bad += 1; continue
        done = v['contentDetails'].get('caption') == 'true'      # true = real subtitles, automatic ones do not count
        say = [f'playlist "{name}"' if name else '', '' if not path else 'subtitles are there' if done else 'subtitles']
        print(f"SEO {r['id']} | {', '.join(x for x in say if x)} | {v['snippet']['title']}")
        if dry:
            wait += bool(path and not done); continue
        failed = ''
        if name:
            try:
                print('   playlist:', yt.add_to_playlist(r['id'], name, lists[name]))
            except YouTubeError as e:
                print(f'   FAILED {e}'); bad += 1; failed = str(e)
        if path and not done and 'quota' not in failed.lower():
            if left[0] < 1:
                wait += 1; print('   subtitles: next run'); continue
            try:
                got = yt.add_captions(r['id'], open(path, 'rb').read())
                left[0] -= got == 'ADDED'
                print('   subtitles:', got)
            except YouTubeError as e:
                print(f'   FAILED {e}'); bad += 1; failed = str(e)
        if 'quota' in failed.lower():
            print('STOP: the daily points are used up, run it again tomorrow'); break
    print(f'SEO: {wait} subtitle files still to send')
    return bad


def fixed_description(text, rule):
    for old, new in rule.get('replace', []):
        text = text.replace(old, new)
    n = rule.get('hashtags')
    if n:
        lines = text.split('\n')
        for i, line in enumerate(lines):
            words = line.split()
            if words and all(re.fullmatch(r'#\w+', w) for w in words):     # only a line that is nothing but hashtags
                lines[i] = ' '.join([w for w in words if w.lower() not in ('#shorts', '#short')][:n])
        text = '\n'.join(lines).rstrip()
    return text


def fix_descriptions(yt, rule, own_id, dry):
    jobs, bad = [], 0
    for v in uploads(yt):
        sn, st = v['snippet'], v['status']
        if sn['channelId'] != own_id or (st['privacyStatus'] != 'public' and not st.get('publishAt')):
            continue
        old, new = sn.get('description', ''), fixed_description(sn.get('description', ''), rule)
        if new.strip() == old.strip():
            continue
        a, b = old.split('\n'), new.split('\n')
        print(f"{'would change' if dry else 'change'} description: {v['id']} ({privacy_text(st)}) {sn['title']}")
        for x in [f'   - {x}' for x in a if x not in b] + [f'   + {x}' for x in b if x not in a]:
            print(x)
        if len(new.strip()) < 0.7 * len(old.strip()):
            print('   SKIP: too much would go'); bad += 1; continue
        jobs.append((v, new))
    for v, new in [] if dry or bad else jobs:
        sn = v['snippet']
        keep = {k: sn[k] for k in ('title', 'tags', 'categoryId', 'defaultLanguage', 'defaultAudioLanguage') if k in sn}
        put(yt, 'videos:snippet', {'id': v['id'], 'snippet': dict(keep, description=new)})
        ok = False
        for wait in WAITS:
            time.sleep(wait)
            now = _get(yt, f"videos?part=snippet,status&id={v['id']}")['items'][0]
            ok = now['snippet']['description'].strip() == new.strip()
            if ok:
                break
        other = [k for k in keep if now['snippet'].get(k) != keep[k]] + \
                [k for k in ('privacyStatus', 'publishAt') if now['status'].get(k) != v['status'].get(k)]
        print(f"   {'SAVED' if ok else 'FAILED'} {v['id']} | anything else changed: {other or 'no'}"); bad += (not ok) or bool(other)
    print(f'descriptions: {len(jobs)} to change')
    return bad


def meta_description(text, r, link=''):
    """The new first paragraph (or a sentence in front of it); sources, chapters and notes stay word for word."""
    text = text.strip()
    if r.get('lead') and not text.startswith(r['lead']):
        text = (r['lead'] + '\n\n' + text.partition('\n\n')[2]).strip()
    if r.get('first') and not text.startswith(r['first']):
        text = f"{r['first']} {text}"
    head = r.get('lead') or r.get('first') or ''
    body = text[len(head):]
    for words in r.get('cut', []):
        body = body.replace(words, '')
    text = re.sub(r'\n{3,}', '\n\n', head + body).strip()
    if link and link not in text:                      # above the hashtags, else at the end
        lines, line = text.split('\n'), f"More like this: {r['link']} {link}"
        if lines[-1].startswith('#'):
            lines[-1:] = [line, '', lines[-1]]
        else:
            lines += ['', line]
        text = '\n'.join(lines)
    return text


def meta_problems(r, new):
    p = [t for t in ('<', '>') if t in new]
    if len(new) > 5000: p.append('description over 5000')
    if sum(len(t) + 2 * (' ' in t) + 1 for t in r['tags']) > 500: p.append('tags over 500 characters')
    if len(set(r['tags'])) != len(r['tags']): p.append('same tag twice')
    return p


def set_meta(yt, rows, own_id, dry):
    vids, links, jobs, bad = {}, {}, [], 0
    for i in range(0, len(rows), 50):
        for v in _get(yt, 'videos?part=snippet,status&id=' + ','.join(r['id'] for r in rows[i:i + 50]))['items']:
            vids[v['id']] = v
    if any(r.get('link') for r in rows):
        for x in _get(yt, 'playlists?part=snippet&mine=true&maxResults=50')['items']:
            links[x['snippet']['title']] = 'https://www.youtube.com/playlist?list=' + x['id']
    for r in rows:
        v = vids.get(r['id'])
        if not v or v['snippet']['channelId'] != own_id or r.get('link') and r['link'] not in links:
            print(f"SKIP {r['id']}: not on this channel, or its playlist is missing"); bad += 1; continue
        sn, st = v['snippet'], v['status']
        if st['privacyStatus'] != 'public' and not st.get('publishAt'):
            print(f"SKIP {r['id']}: {privacy_text(st)}"); continue
        new = meta_description(sn.get('description', ''), r, links.get(r.get('link'), ''))
        probs = meta_problems(r, new)
        if probs:
            print(f"SKIP {r['id']}: {probs}"); bad += 1; continue
        if new == sn.get('description', '').strip() and set(r['tags']) == set(sn.get('tags', [])):
            print(f"ok   {r['id']} is done"); continue
        jobs.append((v, r, new)); print(f"{'would set' if dry else 'set'} META {r['id']} ({privacy_text(st)}) {sn['title']}\n   | " + new[:150].replace('\n', ' / '))
    for v, r, new in [] if dry else jobs:
        sn = v['snippet']
        keep = {k: sn[k] for k in ('title', 'categoryId', 'defaultLanguage', 'defaultAudioLanguage') if k in sn}
        try:
            put(yt, 'videos:snippet', {'id': v['id'], 'snippet': dict(keep, description=new, tags=r['tags'])})
        except YouTubeError as e:
            print(f"   FAILED {v['id']} {e}"); bad += 1
            if 'quota' in str(e).lower():
                print('STOP: the daily points are used up, run it again tomorrow'); break
            continue
        for wait in WAITS:
            time.sleep(wait)
            now = _get(yt, f"videos?part=snippet,status&id={v['id']}")['items'][0]
            ok = now['snippet']['description'].strip() == new and {t.lower() for t in now['snippet'].get('tags', [])} == {t.lower() for t in r['tags']}
            if ok:
                break
        other = [k for k in keep if now['snippet'].get(k) != keep[k]] + [k for k in ('privacyStatus', 'publishAt') if now['status'].get(k) != v['status'].get(k)]
        print(f"   {'SAVED' if ok else 'FAILED'} {v['id']} | anything else changed: {other or 'no'}"); bad += (not ok) or bool(other)
    print(f'META: {len(jobs)} videos to change')
    return bad


def set_category(yt, cat, own_id, dry):
    """Same category on every upload of the channel, private ones too. Title, description, tags, privacy and schedule stay."""
    vids, bad = [v for v in uploads(yt) if v['snippet']['channelId'] == own_id], 0
    jobs = [v for v in vids if v['snippet'].get('categoryId') != cat]
    for v in jobs:
        sn = v['snippet']
        print(f"{'would set' if dry else 'set'} category {sn.get('categoryId')} -> {cat}: {v['id']} ({privacy_text(v['status'])}) {sn['title']}")
        if dry:
            continue
        keep = {k: sn[k] for k in ('title', 'description', 'tags', 'defaultLanguage', 'defaultAudioLanguage') if k in sn}
        try:
            put(yt, 'videos:snippet', {'id': v['id'], 'snippet': dict(keep, categoryId=cat)})
        except YouTubeError as e:
            print(f'   FAILED {e}'); bad += 1
            if 'quota' in str(e).lower():
                print('STOP: the daily points are used up, run it again tomorrow'); break
            continue
        for wait in WAITS:
            time.sleep(wait)
            now = _get(yt, f"videos?part=snippet,status&id={v['id']}")['items'][0]
            if now['snippet'].get('categoryId') == cat:
                break
        ok = now['snippet'].get('categoryId') == cat
        other = [k for k in keep if now['snippet'].get(k) != keep[k]] + [k for k in ('privacyStatus', 'publishAt') if now['status'].get(k) != v['status'].get(k)]
        print(f"   {'SAVED' if ok else 'FAILED'} | anything else changed: {other or 'no'}"); bad += (not ok) or bool(other)
    print(f'category: {len(jobs)} of {len(vids)} videos to change')
    return bad


def set_about(yt, text, dry):
    if len(text) > 1000:
        print('SKIP about: longer than 1000 characters'); return 1
    read = lambda: _get(yt, 'channels?part=brandingSettings&mine=true')['items'][0]
    ch = read()
    old = ch['brandingSettings'].get('channel', {})
    print(f"ABOUT old:\n{old.get('description', '')}\nABOUT new:\n{text}")
    if dry or old.get('description') == text:
        return 0
    put(yt, 'channels:brandingSettings', about_body(ch, text))
    for wait in WAITS:
        time.sleep(wait)
        new = read()['brandingSettings']
        if new['channel'].get('description', '').strip() == text.strip():
            break
    changed = [k for k in set(old) | set(new.get('channel', {})) if k != 'description' and old.get(k) != new['channel'].get(k)]
    if ch['brandingSettings'].get('image') != new.get('image'):
        changed.append('image')
    print('   saved:', new['channel'].get('description', '').strip() == text.strip(), '| anything else changed:', changed or 'no')
    return int(bool(changed) or new['channel'].get('description', '').strip() != text.strip())


def set_ai_label(yt, own_id, dry):
    """Uses ai_disclose.py: YouTube's answer to the update is the proof, reading the video later never shows the flag."""
    from ai_disclose import set_ai_on
    bad = 0
    for v in uploads(yt):
        if v['snippet']['channelId'] != own_id:
            print(f"SKIP {v['id']}: not on this channel"); bad += 1; continue
        ok = set_ai_on(yt, v['id'], dry)
        if dry or not ok:
            bad += not dry; continue
        now = _get(yt, f"videos?part=status&id={v['id']}")['items'][0]['status']
        if privacy_text(now) != privacy_text(v['status']):
            print(f"   CHECK BY HAND: was {privacy_text(v['status'])}, now {privacy_text(now)}"); bad += 1
    return bad


def main(argv):
    if argv[0] in ('list', 'dump'):
        for name, ch in channels_to_check():
            if not os.environ.get(ch['token_secret']):
                continue
            try:
                vids = uploads(client(ch))
            except YouTubeError as e:
                print(f'== {name}: FAILED {e}'); continue
            print(f'== {name}: {len(vids)} uploads')
            for v in vids:
                if argv[0] == 'dump':
                    if v['status']['privacyStatus'] == 'public' or v['status'].get('publishAt'):
                        sn = v['snippet']
                        print('DUMP ' + json.dumps({'channel': name, 'id': v['id'], 'title': sn['title'], 'views': v['statistics'].get('viewCount'),
                                                    'tags': sn.get('tags', []), 'description': sn.get('description', '')}))
                    continue
                print(f"LIST {v['id']} | {privacy_text(v['status'])} | {v['statistics'].get('viewCount', 0)} | "
                      f"{dur_text(v['contentDetails'].get('duration'))} | {v['snippet']['title']}")
        return 0
    dry, bad, left = '--dry-run' in argv, 0, [int(os.environ.get('MAX_CAPTIONS') or MAX_CAPTIONS)]
    for job in json.load(open(argv[0], encoding='utf-8')):
        ch = content_rules.channels()[job['channel']]
        print(f"== {job['channel']}: {job.get('why', '')}")
        yt = client(ch)
        bad += make_private(yt, job.get('private', []), ch['expected_channel_id'], dry)
        if job.get('ai_label'):
            bad += set_ai_label(yt, ch['expected_channel_id'], dry)
        if job.get('covers'):
            bad += set_covers(yt, job['covers'], ch['expected_channel_id'], dry)
        if job.get('descriptions'):
            bad += fix_descriptions(yt, job['descriptions'], ch['expected_channel_id'], dry)
        if job.get('meta'):
            bad += set_meta(yt, job['meta'], ch['expected_channel_id'], dry)
        if job.get('seo'):
            bad += add_seo(yt, job['seo'], ch.get('playlists') or {}, ch['expected_channel_id'], dry, left)
        if job.get('category'):
            bad += set_category(yt, str(job['category']), ch['expected_channel_id'], dry)
        if job.get('about'):
            bad += set_about(yt, job['about'], dry)
    return 1 if bad else 0


if __name__ == '__main__':
    if not sys.argv[1:]:
        raise SystemExit(__doc__)
    sys.exit(main(sys.argv[1:]))
