"""python studio_agent/test_seo.py : subtitles, playlist and search words, against a pretend YouTube."""
import json, os, tempfile
import seo, youtube

T = [{'start': 0.0, 'sents': [{'text': 'Earth just stopped.', 'start': .05, 'end': 2.05}]},
     {'start': 7.45, 'sents': [{'text': 'So does that wall.', 'start': .042, 'end': 1.142},
                               {'text': 'word ' * 30, 'start': 1.0, 'end': 5.0}]}]
rows = seo.cues(T)
assert rows[1][0] == 7.45 + .042 and rows[1][1] <= rows[2][0]           # scene start is added, no overlap
assert len(rows) == 4 and all(len(r[2]) <= 84 for r in rows) and abs(rows[-1][1] - 12.45) < 1e-6
text = seo.srt(rows)
assert text.startswith('1\n00:00:00,050 --> 00:00:02,050\nEarth just stopped.\n') and seo.srt_end(text) == 12.45
assert seo._clock(3661.9996) == '01:01:02,000'

d = tempfile.mkdtemp(); tl = os.path.join(d, 'timeline.json'); json.dump(T, open(tl, 'w'))
ch = {'playlists': {'Space': 'about space'}}
ok = {'search': 'falling elevator', 'playlist': 'Space', 'timeline': tl, 'tags': ['falling elevators'],
      'description': 'You are in a falling elevator and have one jump.'}
assert seo.problems(ok, ch, d, 13) == [], seo.problems(ok, ch, d, 13)
assert os.path.exists(os.path.join(d, seo.SRT))
assert any('wrong or old' in p for p in seo.problems(ok, ch, d, 9))
assert any('missing: elevator' in p for p in seo.problems(dict(ok, description='A falling thing.' + ' ' * 150 + 'elevator'), ch))
assert any('tags' in p for p in seo.problems(dict(ok, tags=['science']), ch))
assert any('playlist' in p for p in seo.problems(dict(ok, playlist='Other'), ch))
assert any('search' in p for p in seo.problems({}, ch))
e = tempfile.mkdtemp()
assert seo.problems({k: v for k, v in ok.items() if k != 'timeline'}, ch, e) and seo.problems(dict(ok, timeline='gone.json'), ch, e)
assert seo.problems(dict(ok, timeline='no speech'), ch, e) == [] and not os.listdir(e)

calls, state = [], {'caps': [{'id': 'A', 'snippet': {'language': 'en', 'trackKind': 'asr'}}], 'lists': [], 'items': [], 'fail': None}


def fake(method, url, data=None, headers=None, timeout=0):
    calls.append((method, url, data))
    if state['fail'] and state['fail'] in url:
        return 403, {}, b'quota'
    kind = url.split('/youtube/v3/')[1].split('?')[0]
    store = {'captions': 'caps', 'playlists': 'lists', 'playlistItems': 'items'}[kind]
    if method == 'GET':
        return 200, {}, json.dumps({'items': state[store]}).encode()
    if kind == 'captions':
        assert url.startswith(youtube.UPLOAD) and b'"videoId": "V"' in data and b'00:00:00,050 -->' in data
        new = {'id': 'C', 'snippet': {'language': 'en', 'trackKind': 'standard'}}
    else:
        new = dict(json.loads(data), id='P')
    state[store].append(new)
    return 200, {}, json.dumps(new).encode()


youtube._req = fake
yt = youtube.YouTube('a', 'b', 'c'); yt.token = 'T'
assert seo.after_upload(yt, 'V', ok, ch, d) == 0
assert state['lists'][0]['status']['privacyStatus'] == 'public' and state['items'][0]['snippet']['resourceId']['videoId'] == 'V'
posts = [c for c in calls if c[0] == 'POST']; assert len(posts) == 3
assert seo.after_upload(yt, 'V', ok, ch, d) == 0 and len([c for c in calls if c[0] == 'POST']) == 3      # again = nothing twice
state['fail'] = 'captions'; assert seo.after_upload(yt, 'V', ok, ch, d) == 1                             # a warning, no crash
state['fail'] = 'playlist'; assert seo.after_upload(yt, 'V', ok, ch, d) == 1

state.update(fail=None, items=[]); youtube.time.sleep = lambda s: None; plain = fake; once = [409, 409]         # two false 409 answers
youtube._req = lambda m, u, *a, **k: (once.pop(), {}, b'exists') if m == 'POST' and 'playlistItems' in u and once else plain(m, u, *a, **k)
assert yt.add_to_playlist('V', 'Space').startswith('ADDED') and len(state['items']) == 1
youtube._req = fake
print('seo OK')

import channel_care as care                                               # videos that are already up
sent = []


class Old:
    def add_to_playlist(self, v, name, text): sent.append(('list', v)); return 'ADDED'
    def add_captions(self, v, data): sent.append(('srt', v)); return 'ADDED'


def vid(i, cap='false', privacy='public', owner='ME'):
    return {'id': i, 'snippet': {'channelId': owner, 'title': i}, 'status': {'privacyStatus': privacy}, 'contentDetails': {'caption': cap}}


care._get = lambda yt, path: {'items': [vid('a'), vid('b', 'true'), vid('c'), vid('p', privacy='private'), vid('x', owner='OTHER')]}
f = os.path.join(d, seo.SRT)
rows = [{'id': i, 'playlist': 'Space', 'srt': f} for i in 'abcpx']
assert care.add_seo(Old(), rows, ch['playlists'], 'ME', True, [1]) == 1 and not sent                     # dry run sends nothing
assert care.add_seo(Old(), rows, ch['playlists'], 'ME', False, [1]) == 1                                 # x is not ours
assert sent == [('list', 'a'), ('srt', 'a'), ('list', 'b'), ('list', 'c')]                               # b has subtitles, c waits, p is private
print('old videos OK')

t = 'Old lead.\nDead line\n\nSources:\n- NASA\nDROP\n\n#a #b'                                          # new search words on old videos
r = {'id': 'a', 'lead': 'New lead?', 'cut': ['DROP'], 'link': 'Space', 'tags': ['x y', 'z']}
n = care.meta_description(t, r, 'http://l')
assert n == 'New lead?\n\nSources:\n- NASA\n\nMore like this: Space http://l\n\n#a #b' and care.meta_description(n, r, 'http://l') == n, n
r = {'first': 'Why?', 'tags': []}
assert care.meta_description(t, r).startswith('Why? Old lead.') and care.meta_description(care.meta_description(t, r), r).count('Why?') == 1
puts, kept = [], {i: vid(i) for i in 'ax'}; kept.update(p=vid('p', privacy='private')); kept['x']['snippet']['channelId'] = 'OTHER'
care._get = lambda yt, path: {'items': [json.loads(json.dumps(kept[i])) for i in path.split('id=')[1].split(',')]}
care.put = lambda yt, part, body: (puts.append(body), kept[body['id']]['snippet'].update(body['snippet'])); care.WAITS = (0,)
rows = [{'id': i, 'first': 'Why?', 'tags': ['x']} for i in 'apx']
assert care.set_meta(Old(), rows, 'ME', True) == 1 and not puts
assert care.set_meta(Old(), rows, 'ME', False) == 1                                                      # 1 = only the foreign one
assert care.set_meta(Old(), rows, 'ME', False) == 1 and [b['id'] for b in puts] == ['a'] and puts[0]['snippet']['title'] == 'a'  # private + foreign left alone
print('meta OK')
