"""Post one top-level comment from the channel itself on one of its own PUBLIC videos (e.g. the A/B question).
YouTube's API cannot pin a comment: the owner pins it in the app (comment > three dots > Pin).
YouTube does not take comments on a private / scheduled video, so run this after the video is public.
Usage: python studio_agent/post_comment.py <refresh-token env var name> <video_id> "<text>" [--dry-run]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from youtube import API, YouTube, _req


def post_comment(yt, vid, text, dry=False):
    code, _, raw = _req('GET', f'{API}/videos?part=status,snippet&id={vid}', headers=yt._auth())
    items = json.loads(raw).get('items', []) if code == 200 else []
    if not items:
        print(f'{vid}: not found on this channel (HTTP {code})'); return None
    st, sn = items[0]['status'], items[0]['snippet']
    if st.get('privacyStatus') != 'public':
        print(f"{vid}: still {st.get('privacyStatus')} (publishes {st.get('publishAt')}), comment NOT posted | {sn['title']}"); return None
    if dry:
        print(f'{vid}: would post: {text!r} | {sn["title"]}'); return None
    body = {'snippet': {'videoId': vid, 'topLevelComment': {'snippet': {'textOriginal': text}}}}
    code, _, raw = _req('POST', f'{API}/commentThreads?part=snippet', json.dumps(body).encode(),
                        yt._auth({'Content-Type': 'application/json'}))
    if code != 200:
        print(f'{vid}: comment failed (HTTP {code}): {raw[:300]!r}'); return None
    cid = json.loads(raw)['id']
    print(f'{vid}: COMMENT POSTED ({cid}) | {sn["title"]} | pin it in the YouTube app')
    return cid


if __name__ == '__main__':
    tok, vid, text = sys.argv[1], sys.argv[2], sys.argv[3]
    yt = YouTube(os.environ['YT_CLIENT_ID'], os.environ['YT_CLIENT_SECRET'], os.environ[tok])
    sys.exit(0 if post_comment(yt, vid, text, '--dry-run' in sys.argv) or '--dry-run' in sys.argv else 1)
