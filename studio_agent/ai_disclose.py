"""Turn ON YouTube's "Altered or synthetic content" (status.containsSyntheticMedia) for videos already uploaded.
NOTE (29 Dec 2026): "ON" here is YouTube's answer to our update only. Reading the same videos later (videos.list) returned no flag at all
for 11 of 11 videos, so the API cannot prove it is saved. Only YouTube Studio (Edit > Altered content) shows the real state.
The owner looked in Studio on 29 Dec for 2sVMnQL_D8o (set by this script): it is ON there, so the update is saved for at least that video.
Keeps privacy and the scheduled publish time as they are; changes nothing else.
Usage: python studio_agent/ai_disclose.py <refresh-token env var name> <id1,id2,...> [--dry-run]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from youtube import API, _req


def set_ai_on(yt, vid, dry=False):
    """Returns True when YouTube reports the disclosure ON after the call."""
    code, _, raw = _req('GET', f'{API}/videos?part=status,snippet&id={vid}', headers=yt._auth())
    items = json.loads(raw).get('items', []) if code == 200 else []
    if not items:
        print(f'{vid}: not found on this channel (HTTP {code})'); return False
    st, title = items[0]['status'], items[0]['snippet']['title']
    if st.get('containsSyntheticMedia') is True:
        print(f'{vid}: already ON | {title}'); return True
    if dry:
        print(f'{vid}: OFF, would turn ON | {title}'); return False
    body = {k: v for k, v in st.items() if k not in ('uploadStatus', 'failureReason', 'rejectionReason', 'madeForKids')}
    body['containsSyntheticMedia'] = True
    code, _, raw = _req('PUT', f'{API}/videos?part=status', json.dumps({'id': vid, 'status': body}).encode(),
                        yt._auth({'Content-Type': 'application/json'}))
    if code != 200:
        print(f'{vid}: update failed (HTTP {code}): {raw[:300]!r}'); return False
    s2 = json.loads(raw)['status']
    ok = s2.get('containsSyntheticMedia') is True
    print(f"{vid}: {'ON' if ok else 'still OFF'} | {s2.get('privacyStatus')} {s2.get('publishAt') or ''} | {title}")
    return ok


if __name__ == '__main__':
    from youtube import YouTube
    tok, ids = sys.argv[1], [x.strip() for x in sys.argv[2].split(',') if x.strip()]
    yt = YouTube(os.environ['YT_CLIENT_ID'], os.environ['YT_CLIENT_SECRET'], os.environ[tok])
    res = [set_ai_on(yt, v, '--dry-run' in sys.argv) for v in ids]
    print(f'{sum(res)}/{len(res)} ON')
