"""Stop a scheduled YouTube video from publishing: it stays PRIVATE (nothing is deleted).
With a 3rd argument (RFC3339 time, e.g. 2026-12-17T10:00:00Z) it is re-scheduled to publish then instead.
Usage: python studio_agent/unschedule.py <video_id> <refresh-token env var name> [publish_at | check]
With 'check' as the 3rd argument it only prints the status (changes nothing)."""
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
print('before:', st.get('privacyStatus'), st.get('publishAt'), '| AI disclosure:', st.get('containsSyntheticMedia'), '|', items[0]['snippet']['title'])
if check_only:
    sys.exit(0)
new_at = sys.argv[3].strip() if len(sys.argv) > 3 else ''
st.pop('publishAt', None); st['privacyStatus'] = 'private'
if new_at:
    st['publishAt'] = new_at
if os.environ.get('KEEP_AI_ON', '1') == '1' and st.get('containsSyntheticMedia') is True:
    st['containsSyntheticMedia'] = True   # never drop "altered or synthetic" while re-timing
for k in ('uploadStatus', 'failureReason', 'rejectionReason', 'madeForKids'):
    st.pop(k, None)
body = json.dumps({'id': vid, 'status': st}).encode()
code, _, raw = _req('PUT', f'{API}/videos?part=status', body, yt._auth({'Content-Type': 'application/json'}))
if code != 200:
    sys.exit(f'update failed (HTTP {code}): {raw[:400]!r}')
s2 = json.loads(raw)['status']
print('after:', s2.get('privacyStatus'), s2.get('publishAt'), f'-> publishes at {new_at}' if new_at else '-> will NOT publish')
