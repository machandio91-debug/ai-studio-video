"""Stop a scheduled YouTube video from publishing: it stays PRIVATE (nothing is deleted).
Usage: python studio_agent/unschedule.py <video_id> <refresh-token env var name>"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from youtube import YouTube, API, _req

vid, tok_env = sys.argv[1], sys.argv[2]
check_only = len(sys.argv) > 3 and sys.argv[3] == 'check'
yt = YouTube(os.environ['YT_CLIENT_ID'], os.environ['YT_CLIENT_SECRET'], os.environ[tok_env])
code, _, raw = _req('GET', f'{API}/videos?part=status,snippet&id={vid}', headers=yt._auth())
items = json.loads(raw).get('items', []) if code == 200 else []
if not items:
    sys.exit(f'video not found on this channel (HTTP {code}): {raw[:300]!r}')
st = items[0]['status']
print('before:', st.get('privacyStatus'), st.get('publishAt'), '|', items[0]['snippet']['title'])
if check_only:
    sys.exit(0)
st.pop('publishAt', None); st['privacyStatus'] = 'private'
for k in ('uploadStatus', 'failureReason', 'rejectionReason', 'madeForKids'):
    st.pop(k, None)
body = json.dumps({'id': vid, 'status': st}).encode()
code, _, raw = _req('PUT', f'{API}/videos?part=status', body, yt._auth({'Content-Type': 'application/json'}))
if code != 200:
    sys.exit(f'update failed (HTTP {code}): {raw[:400]!r}')
s2 = json.loads(raw)['status']
print('after:', s2.get('privacyStatus'), s2.get('publishAt'), '-> will NOT publish')
