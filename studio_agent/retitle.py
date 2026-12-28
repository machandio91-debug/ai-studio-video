"""Fix titles of videos that are already on YouTube (public or scheduled), using the channel's own token.

Fixes come from a JSON file (one entry per video), so every change is written down in the repo first:
  [{"channel": "scalescope", "id": "vK17xBMeAPs", "title": "How Long to Count $1 Trillion at $1 a Second?"},
   {"channel": "explainerwithmr", "id": "n4sndQm9iqE", "title": "strip"}]      # "strip" = only remove emoji / #hashtags
  optional "thumbnail": "path/in/repo.jpg" also sets a new cover (same video, same token)

  python studio_agent/retitle.py research/title_fixes.json [--dry-run]

Safety: the video must belong to that channel (channels.json expected_channel_id), the new title must pass
content_rules.title_problems, and only the title changes (description, tags, category, privacy, schedule stay).
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content_rules
from youtube import YouTube, API, _req

HASHTAG = re.compile(r'\s*#\w+')


def stripped(title):
    t = content_rules.EMOJI.sub('', title)
    t = HASHTAG.sub('', t)
    return re.sub(r'\s{2,}', ' ', t).strip(' -|')


def new_title(old, wanted):
    return stripped(old) if wanted.strip().lower() == 'strip' else wanted.strip()


def main(argv):
    path, dry = argv[0], '--dry-run' in argv
    fixes = json.load(open(path, encoding='utf-8'))
    chans = content_rules.channels()
    clients, failed = {}, 0
    for fx in fixes:
        ch = chans[fx['channel']]
        tok = ch['token_secret']
        if tok not in clients:
            clients[tok] = YouTube(os.environ['YT_CLIENT_ID'], os.environ['YT_CLIENT_SECRET'], os.environ[tok])
        yt = clients[tok]
        code, _, raw = _req('GET', f"{API}/videos?part=snippet,status&id={fx['id']}", headers=yt._auth())
        items = json.loads(raw).get('items', []) if code == 200 else []
        if not items:
            print(f"SKIP {fx['id']}: not found on {fx['channel']} (HTTP {code})"); failed += 1; continue
        sn, st = items[0]['snippet'], items[0]['status']
        if sn.get('channelId') != ch['expected_channel_id']:
            print(f"SKIP {fx['id']}: belongs to another channel"); failed += 1; continue
        old, title = sn['title'], new_title(sn['title'], fx['title'])
        state = 'scheduled ' + st['publishAt'] if st.get('publishAt') else st.get('privacyStatus')
        probs = content_rules.title_problems(title)
        if probs:
            print(f"SKIP {fx['id']}: new title has problems {probs}: {title!r}"); failed += 1; continue
        thumb = fx.get('thumbnail')  # optional: repo path of a new .jpg cover for this video
        if thumb and not os.path.isfile(thumb):
            print(f"SKIP {fx['id']}: thumbnail file not found: {thumb}"); failed += 1; continue
        if thumb:
            print(f"{'would set' if dry else 'set'} thumbnail {fx['id']}: {thumb}")
            if not dry and not yt.set_thumbnail(fx['id'], thumb):
                failed += 1
            elif not dry:
                print(f"   thumbnail: SET")
        if title == old:
            print(f"ok   {fx['id']} ({state}) already fine: {old}"); continue
        print(f"{'would change' if dry else 'change'} {fx['id']} ({state})\n   old: {old}\n   new: {title}")
        if dry:
            continue
        keep = {k: sn[k] for k in ('description', 'tags', 'categoryId', 'defaultLanguage', 'defaultAudioLanguage') if k in sn}
        body = json.dumps({'id': fx['id'], 'snippet': dict(keep, title=title)}).encode()
        code, _, raw = _req('PUT', f'{API}/videos?part=snippet', body, yt._auth({'Content-Type': 'application/json'}))
        if code == 403 and b'insufficient' in raw.lower():
            print(f'   STOP: the {tok} token may only upload, not edit. Make a new token with '
                  'studio_agent/get_refresh_token.py (it now asks for edit permission), save it in that secret, run again.')
            return 1
        if code != 200:
            print(f'   FAILED (HTTP {code}): {raw[:300]!r}'); failed += 1
    return 1 if failed else 0


if __name__ == '__main__':
    if not sys.argv[1:]:
        raise SystemExit(__doc__)
    sys.exit(main(sys.argv[1:]))
