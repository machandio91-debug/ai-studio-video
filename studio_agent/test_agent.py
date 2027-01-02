"""
Offline tests for Studio Agent (no Google account, no LLM needed).

  python studio_agent/test_agent.py            # fast unit + mock-upload tests
  python studio_agent/test_agent.py --render   # also renders a short real video and 'uploads' it to the mock server
"""
import datetime as dt, http.server, json, os, shutil, subprocess, sys, tempfile, threading

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

UPLOADED = {}


class MockYT(http.server.BaseHTTPRequestHandler):
    channel = {'id': 'UCtest123', 'snippet': {'title': 'Explainer With MR', 'customUrl': '@explainerwithmr'}}

    def _send(self, code, body=b'', headers=None):
        self.send_response(code)
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)

    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0); body = self.rfile.read(n)
        if self.path.startswith('/token'):
            ok = b'refresh_token=good' in body
            return self._send(200 if ok else 400, json.dumps({'access_token': 'AT'} if ok else {'error': 'invalid_grant'}).encode())
        if self.path.startswith('/upload/videos'):
            UPLOADED['meta'] = json.loads(body); UPLOADED['bytes'] = b''
            return self._send(200, b'', {'Location': f'http://127.0.0.1:{self.server.server_port}/session'})
        if self.path.startswith('/upload/thumbnails'):
            UPLOADED['thumb'] = len(body); return self._send(200, b'{}')
        self._send(404)

    def do_PUT(self):
        n = int(self.headers.get('Content-Length') or 0); UPLOADED['bytes'] += self.rfile.read(n)
        total = int(self.headers['Content-Range'].split('/')[1])
        if len(UPLOADED['bytes']) < total:
            return self._send(308, b'', {'Range': f'bytes=0-{len(UPLOADED["bytes"]) - 1}'})
        self._send(200, json.dumps({'id': 'VID123'}).encode())

    def do_GET(self):
        if self.path.startswith('/api/channels'):
            assert self.headers['Authorization'] == 'Bearer AT'
            return self._send(200, json.dumps({'items': [self.channel]}).encode())
        self._send(404)

    def log_message(self, *a):
        pass


def start_mock():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), MockYT)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    port = srv.server_port
    os.environ.update(YT_TOKEN_URL=f'http://127.0.0.1:{port}/token', YT_API_BASE=f'http://127.0.0.1:{port}/api',
                      YT_UPLOAD_BASE=f'http://127.0.0.1:{port}/upload')
    return srv


def check(name, cond):
    print(('PASS ' if cond else 'FAIL ') + name)
    if not cond:
        raise SystemExit(1)


def unit_tests(tmp):
    import agent
    agent.STATE = os.path.join(tmp, 'state'); agent.QUEUE = os.path.join(tmp, 'queue'); os.makedirs(agent.QUEUE)
    cfg = agent.load_config()
    ch = dict(cfg['channels']['explainerwithmr'], enabled=True)   # tests the schedule logic even while the channel is switched off
    tue = dt.date(2026, 12, 1)                       # a Tuesday (upload day 1)
    check('due on an upload day with no history', agent.due_reason('explainerwithmr', ch, tue) is None)
    check('not due on a non-upload day', agent.due_reason('explainerwithmr', ch, tue + dt.timedelta(days=1)) is not None)
    agent.save_state('explainerwithmr', {'videos': [{'date': '2026-11-30', 'status': 'uploaded', 'topic': 'What if the Moon vanished', 'title': 'x'}]})
    check('gap rule blocks a too-recent upload', 'too recent' in (agent.due_reason('explainerwithmr', ch, tue) or ''))
    check('similar topic is detected across channels', agent.too_similar('What if the Moon disappeared?', agent.all_used_topics(cfg)))
    check('different topic passes', not agent.too_similar('Why is the ocean salty', agent.all_used_topics(cfg)))
    open(os.path.join(agent.QUEUE, 'scalescope.txt'), 'w').write('# x\nWhat if the moon vanished\nWhy rent keeps rising\n')
    check('queue skips used topic and returns the next', agent.pop_queue('scalescope', agent.all_used_topics(cfg)) == 'Why rent keeps rising')
    check('queue marks topic done', '# done' in open(os.path.join(agent.QUEUE, 'scalescope.txt')).read())
    p = {'title': 'SHOCKING: You Won\'t Believe This!!!', 'youtube_title_options': ['Why Rent Keeps Rising Faster Than Pay'],
         'description': 'See https://spam.example now', 'hashtags': ['#Money', 'Rent'],
         'scenes': [{'title': 'A', 'narration': 'word ' * 700}, {'title': 'B', 'narration': 'end.'}]}
    fin = dict(cfg['channels']['scalescope'], finance_disclaimer=True)  # sample finance channel (ScaleScope itself is no longer finance)
    ok, notes = agent.quality_check(p, fin)
    check('clickbait title rejected, honest option chosen', ok and p['title'] == 'Why Rent Keeps Rising Faster Than Pay')
    check('links removed from description', 'http' not in p['description'])
    check('finance disclaimer added', agent.DISCLAIMER in p['scenes'][-1]['narration'])
    d = agent.build_description(p, fin, [{'start': 0, 'title': 'A'}, {'start': 75, 'title': 'B'}])
    check('description has chapters + disclaimer', '0:00 A' in d and '1:15 B' in d and agent.DISCLAIMER in d)
    sh = dict(cfg['channels']['explainerwithmr_shorts'], enabled=True)  # scheduling logic; the channel itself may be disabled in channels.json
    check('Short is due every day', all(agent.due_reason('explainerwithmr_shorts', sh, tue + dt.timedelta(days=i)) is None for i in range(7)))
    check('Shorts use the same channel token', sh['token_secret'] == ch['token_secret'] and sh['aspect'] == '9:16')
    agent.save_state('explainerwithmr_shorts', {'videos': []})
    check('a Short may NOT repeat a long video subject', agent.too_similar('What if the Moon vanished', agent.all_used_topics(cfg, 'short')))
    open(os.path.join(agent.QUEUE, 'explainerwithmr_shorts.txt'), 'w').write('# x\nWhat if you stayed awake 3 days?\n')
    check('Short topic comes from its own queue', agent.choose_topic('explainerwithmr_shorts', sh, cfg, 'auto', '')[0] == 'What if you stayed awake 3 days?')
    ps = {'title': 'What If You Stayed Awake 3 Days?', 'description': 'D', 'hashtags': ['#Science'],
          'scenes': [{'title': 'A', 'narration': 'word ' * 100}, {'title': 'B', 'narration': 'end.'}]}
    ok, _ = agent.quality_check(ps, sh)
    check('Short title has no #Shorts (description only)', ok and '#' not in ps['title'])
    ds = agent.build_description(ps, sh, [{'start': 0, 'title': 'A'}])
    check('Short description has no chapters, has #Shorts', 'Chapters' not in ds and '#Shorts' in ds)
    check('morning run schedules public at 20:00 PKT same day', agent.publish_at(sh, cfg, dt.datetime(2026, 12, 9, 4, 0)) == '2026-12-09T15:00:00Z')
    check('run after 20:00 PKT schedules next day', agent.publish_at(sh, cfg, dt.datetime(2026, 12, 9, 15, 30)) == '2026-12-10T15:00:00Z')
    check('no publish_time = stays private', agent.publish_at({}, cfg) is None)


def upload_tests(tmp):
    import importlib, youtube
    importlib.reload(youtube)
    vid = os.path.join(tmp, 'v.mp4'); open(vid, 'wb').write(os.urandom(int(youtube.CHUNK * 2.5)))
    yt = youtube.YouTube('cid', 'sec', 'good', log=lambda *a: None)
    me = yt.verify_channel('', '@ExplainerWithMR')
    check('channel verified by handle (case-insensitive)', me['id'] == 'UCtest123')
    try:
        yt.verify_channel('', '@ScaleScope-l3g'); check('wrong channel blocked', False)
    except youtube.YouTubeError as e:
        check('wrong channel blocked', 'WRONG CHANNEL' in str(e))
    me = yt.verify_channel('UCtest123', '@OldHandleRenamed')
    check('renamed handle OK when channel ID matches', me['id'] == 'UCtest123')
    try:
        yt.verify_channel('UCother999', '@ExplainerWithMR'); check('wrong channel ID blocked', False)
    except youtube.YouTubeError as e:
        check('wrong channel ID blocked', 'WRONG CHANNEL' in str(e))
    v = yt.upload(vid, 'T', 'D', ['a'], '28', 'private')
    check('resumable upload in 3 chunks completes', v == 'VID123' and len(UPLOADED['bytes']) == os.path.getsize(vid))
    check('uploaded as private with AI disclosure', UPLOADED['meta']['status'] == {'privacyStatus': 'private', 'selfDeclaredMadeForKids': False, 'containsSyntheticMedia': True})
    try:
        youtube.YouTube('cid', 'sec', 'bad', log=lambda *a: None).my_channel(); check('bad token reported', False)
    except youtube.YouTubeError as e:
        check('bad token reported clearly', 'token refresh failed' in str(e))


def render_test(tmp, models):
    proj = {'title': 'Why The Sky Is Blue Test', 'topic': 'Why is the sky blue', 'description': 'Test video.',
            'hashtags': ['#Science'], 'youtube_title_options': ['Why The Sky Is Blue Test'],
            'scenes': [{'title': 'Hook', 'narration': 'Look up on a clear day and the sky is blue. But sunlight is white. So where does the blue come from?',
                        'shots': ['sky'], 'visuals': [{'scene': 'sun', 'label': 'WHY BLUE?'}]},
                       {'title': 'Scattering', 'narration': 'Sunlight hits tiny air molecules. Blue light scatters much more than red light, so blue reaches your eyes from every direction.',
                        'shots': ['air'], 'visuals': [{'scene': 'atom', 'label': 'SCATTERING'}]},
                       {'title': 'Sunset', 'narration': 'At sunset light travels through more air, so the blue is scattered away and reds remain. Follow for more science.',
                        'shots': ['sunset'], 'visuals': [{'scene': 'nature', 'label': 'SUNSET'}]}],
            'engine': 'anim2d', 'aspect': '16:9', 'voice': 'am_michael', 'speed': 1.0, 'lang': 'en-us', 'music': 'auto'}
    pp = os.path.join(tmp, 'p.json'); json.dump(proj, open(pp, 'w'))
    env = dict(os.environ, YT_CLIENT_ID='cid', YT_CLIENT_SECRET='sec', YT_REFRESH_TOKEN_EXPLAINERWITHMR='good')
    cfgdir = os.path.join(tmp, 'cfg'); out = os.path.join(tmp, 'out')
    # minutes=0.2 so the short test script passes the length check
    code = ("import sys,agent,json;agent.locked=lambda k:False;agent.STATE=sys.argv[1];c=agent.load_config();c['channels']['explainerwithmr'].update(minutes=0.2,expected_channel_id='UCtest123');"
            "agent.load_config=lambda *a:c;sys.argv=['agent','run','--channel','explainerwithmr','--force','--project',sys.argv[2],'--out',sys.argv[3],'--models',sys.argv[4]];agent.main()")
    r = subprocess.run([sys.executable, '-c', code, os.path.join(cfgdir, 'state'), pp, out, models], cwd=HERE, env=env)
    check('end-to-end run exits OK', r.returncode == 0)
    st = json.load(open(os.path.join(cfgdir, 'state', 'explainerwithmr.json')))
    check('memory saved with video id', st['videos'][-1]['video_id'] == 'VID123' and st['videos'][-1]['status'] == 'uploaded')
    check('thumbnail uploaded', UPLOADED.get('thumb', 0) > 10000)
    mp4s = [os.path.join(dp, f) for dp, _, fs in os.walk(out) for f in fs if f.endswith('.mp4') and '_work' not in dp]
    check('final mp4 exists', bool(mp4s))
    os.makedirs(os.path.join(HERE, '..', 'agent_output'), exist_ok=True)
    shutil.copy(mp4s[0], os.path.join(HERE, '..', 'agent_output', 'agent_test_video.mp4'))
    shutil.copy([os.path.join(dp, f) for dp, _, fs in os.walk(out) for f in fs if f == 'thumbnail.jpg'][0], os.path.join(HERE, '..', 'agent_output', 'agent_test_thumbnail.jpg'))


class MockMuse(http.server.BaseHTTPRequestHandler):
    clip = b''
    tasks = {}

    def _send(self, code, body=b'', ctype='application/json'):
        self.send_response(code); self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)

    def do_GET(self):
        if self.headers.get('Authorization') != 'Bearer mk':
            return self._send(401, b'{}')
        if self.path == '/readyz':
            return self._send(200, json.dumps({'status': 'ok', 'accounts': 1, 'browser_running': True}).encode())
        if self.path.startswith('/v1/videos/'):
            tid = self.path.rsplit('/', 1)[1]; n = self.tasks[tid] = self.tasks[tid] + 1
            if 'refuse' in tid:
                return self._send(200, json.dumps({'status': 'failed', 'error': 'x 仅返回文本: sorry'}).encode())
            body = {'status': 'running'} if n < 2 else {'status': 'completed', 'video': {'url': f'/v1/media/{tid}.mp4'}}
            return self._send(200, json.dumps(body).encode())
        if self.path.startswith('/v1/media/'):
            return self._send(200, self.clip, 'video/mp4')
        self._send(404)

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        assert body['aspect_ratio'] == '16:9' and 'no on-screen text' in body['prompt']
        tid = f'task{len(self.tasks)}' + ('refuse' if 'REFUSE' in body['prompt'] else '')
        self.tasks[tid] = 0
        self._send(200, json.dumps({'task_id': tid}).encode())

    def log_message(self, *a):
        pass


def muse_tests(tmp):
    import muse_provider
    muse_provider.POLL = 0.01
    clip = os.path.join(tmp, 'c.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc=size=320x180:rate=24', '-t', '2', clip], check=True)
    MockMuse.clip = open(clip, 'rb').read()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), MockMuse)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}'
    proj = {'scenes': [{'title': f'S{i}', 'shots': ['a', 'b']} for i in range(3)]}
    ch = {'aspect': '16:9', 'muse_max_clips': 3}
    work = os.path.join(tmp, 'muse_work')
    m = muse_provider.Muse(base, 'mk', log=lambda *a: None)
    n = muse_provider.make_clips(proj, work, ch, log=lambda *a: None, muse=m)
    files = sorted(os.listdir(os.path.join(work, 'clips')))
    check('Muse makes only muse_max_clips new clips', n == 3)
    check('every shot gets a clip (rest reuse Muse clips)', len(files) == 6)
    check('first shot of each scene came from Muse first', all(os.path.getsize(os.path.join(work, 'clips', f's{i:02d}_00.mp4')) > 1000 for i in range(3)))
    down = muse_provider.Muse('http://127.0.0.1:9', 'mk', log=lambda *a: None)
    check('Muse unreachable -> 0 clips, normal engine used', muse_provider.make_clips(proj, os.path.join(tmp, 'w2'), ch, log=lambda *a: None, muse=down) == 0)
    check('wrong Muse key -> not healthy', not muse_provider.Muse(base, 'bad', log=lambda *a: None).healthy())
    try:
        m.video('REFUSE ' + muse_provider.shot_prompt('x', 't', ch, 0), os.path.join(tmp, 'r.mp4')); check('Muse refusal reported', False)
    except muse_provider.MuseError as e:
        check('Muse refusal reported', 'refused' in str(e))
    import agent
    check('muse channel renders missing shots with fallback engine', agent.render_engine({'engine': 'muse'}) == 'anim2d' and agent.render_engine({'engine': 'anim2d'}) == 'anim2d')


class MockOmni(http.server.BaseHTTPRequestHandler):
    seen = {}

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        if self.path.startswith('/garbled'):   # what retired GitHub Models sends: 200 with a plain "OK"
            self.send_response(200); self.end_headers(); self.wfile.write(b'OK'); return
        MockOmni.seen = {'path': self.path, 'auth': self.headers.get('Authorization'), 'model': body.get('model')}
        if self.headers.get('Authorization') != 'Bearer ok':
            self.send_response(401); self.end_headers(); return
        out = json.dumps({'choices': [{'message': {'content': 'Sure! ```json\n{"title": "T"}\n```'}}]}).encode()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(out)

    def log_message(self, *a):
        pass


def omniroute_tests():
    sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'night_studio'))
    import script_writer as sw
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), MockOmni)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    old = {k: os.environ.get(k) for k in ('OMNIROUTE_BASE_URL', 'OMNIROUTE_API_KEY')}
    os.environ['OMNIROUTE_BASE_URL'] = f'http://127.0.0.1:{srv.server_port}'
    os.environ['OMNIROUTE_API_KEY'] = 'ok'
    try:
        out = sw.llm('hi', 'x', 'omniroute')
        check('OmniRoute: JSON pulled out of prose/fences', json.loads(out) == {'title': 'T'})
        check('OmniRoute: /v1/chat/completions, bearer key, model auto',
              MockOmni.seen == {'path': '/v1/chat/completions', 'auth': 'Bearer ok', 'model': 'auto'})
        os.environ['OMNIROUTE_API_KEY'] = 'bad'
        try:
            sw.openai_compat('hi'); check('OmniRoute: wrong key reported', False)
        except RuntimeError as e:
            check('OmniRoute: wrong key reported', '401' in str(e))
        os.environ['OMNIROUTE_BASE_URL'] = ''
        keys = ('GEMINI_API_KEY', 'GEMINI_BASE_URL', 'GROQ_API_KEY', 'GROQ_BASE_URL', 'GEMINI_MODEL')
        saved = {k: os.environ.pop(k, None) for k in keys}
        sleep, sw.time.sleep = sw.time.sleep, lambda s: None
        sw.OLLAMA = 'http://127.0.0.1:9'
        try:
            port = srv.server_port
            os.environ.update({'GEMINI_API_KEY': 'ok', 'GEMINI_BASE_URL': f'http://127.0.0.1:{port}/garbled-base',
                               'GROQ_API_KEY': 'ok', 'GROQ_BASE_URL': f'http://127.0.0.1:{port}/v1'})
            check('auto order: Gemini first, Groq backup', sw.available() == ['gemini', 'groq'])
            check('Gemini down -> Groq answers', json.loads(sw.llm('hi', 'x', 'auto')) == {'title': 'T'})
            check('Groq default model sent', MockOmni.seen['model'] == 'llama-3.3-70b-versatile')
            check("old 'github' setting still works (= auto)", json.loads(sw.llm('hi', 'x', 'github')) == {'title': 'T'})
            os.environ['GEMINI_BASE_URL'] = f'http://127.0.0.1:{port}/v1'; os.environ['GEMINI_MODEL'] = 'g-test'
            sw.llm('hi', 'x', 'auto')
            check('Gemini used when it works, GEMINI_MODEL respected', MockOmni.seen['model'] == 'g-test')
            for k in keys:
                os.environ.pop(k, None)
            try:
                sw.llm('hi', 'x', 'auto'); check('no AI key -> clear error', False)
            except RuntimeError as e:
                check('no AI key -> clear error', 'GEMINI_API_KEY' in str(e))
        finally:
            sw.time.sleep = sleep
            for k, v in saved.items():
                os.environ.pop(k, None) if v is None else os.environ.__setitem__(k, v)
    finally:
        for k, v in old.items():
            os.environ.pop(k, None) if v is None else os.environ.__setitem__(k, v)
        srv.shutdown()


def rules_tests():
    import agent
    import content_rules as cr
    check('every channel has its own voice', cr.voice_problems() == [])
    check('shared voice is caught', cr.voice_problems({'a': {'handle': '@a', 'voice': 'x'}, 'b': {'handle': '@b', 'voice': 'x'}}) != [])
    check('same channel (long + Shorts) may share its voice', cr.voice_problems({'a': {'handle': '@a', 'voice': 'x'}, 'b': {'handle': '@a', 'voice': 'x'}}) == [])
    check('emoji + #shorts + clickbait caught', len(cr.title_problems("Everyone Laughed at His Holes 🌳😱 #shorts")) == 3)
    check('plain question title passes', cr.title_problems('How Did One Farmer Turn Dead Land Into a Forest?') == [])
    rows = [('2026-12-16', 'What If Earth Shrank 1% Every Day?'), ('2026-12-16', 'What If a Black Hole Came for Earth?')]
    check('same topic (Short + long) caught', cr.repeat_problems('What If Earth Shrank Every Day and Couldn\'t Stop?', 'x', '2026-12-17', rows) != [])
    check('different topic passes', cr.repeat_problems('What If the Moon Came 20x Closer?', 'x', '2026-12-17', rows) == [])
    check('3rd upload on one day caught', any('a day' in p for p in cr.repeat_problems('Why Do Cats Purr?', 'x', '2026-12-16', rows)))
    check('shorts tag on a long video caught', cr.tag_problems(['farming', 'shorts'], is_short=False) != [])
    wi = [('2026-12-18', 'What If the Moon Came 20x Closer?'), ('2026-12-17', 'What If Earth Shrank 1% Every Day?'),
          ('2026-12-16', 'What If a Black Hole Came for Earth?')]
    check('same title opening 3 of 5 times blocked', cr.shape_problems('What If You Fell Into Uranus?', 'explainerwithmr', wi) != [])
    check('a different opening passes', cr.shape_problems('Why Do Astronauts Grow Taller in Space?', 'explainerwithmr', wi) == [])
    check('ScaleScope flat statement blocked', cr.shape_problems('A Tree 75 Ft Taller Than the Statue of Liberty', 'scalescope', []) != [])
    check('ScaleScope battle title passes', cr.shape_problems('Blue Whale vs Megalodon: Who Is Bigger?', 'scalescope', []) == [])
    check('clock emoji caught', cr.title_problems('What If Gravity Doubled? ⏱') != [])
    import title_audit as ta
    old_rows = ta.rows
    ta.rows = lambda k: {'scalescope': [('2026-12-18', 'A Cat Beats a Human 🐈 #shorts', 'a1', 'public'),
                                        ('2026-12-18', 'Gold Fits in One Cube', 'a2', 'scheduled 22 Dec 10:00 PM PKT'),
                                        ('2026-11-01', 'Old 🐍', 'a3', 'public'),
                                        ('2026-12-18', "You Won't Believe This", 'a4', 'private')]}.get(k, [])
    try:
        fx, rep = ta.audit(today=__import__('datetime').date(2026, 12, 19))
    finally:
        ta.rows = old_rows
    check('title audit: emoji title auto-fixed, old + private skipped', [f['id'] for f in fx] == ['a1'])
    check('title audit: flat scheduled ScaleScope title reported', len(rep) == 1 and 'a2' in rep[0])
    check('agent strips emoji and hashtags from titles', agent.clean_title('Why Do We Yawn? 🥱 #shorts') == 'Why Do We Yawn?')


def variety_tests(tmp):
    import content_rules as cr
    import variety as va
    import channel_care as cc
    from PIL import Image
    V = lambda s, e='fact', l='a kitchen table seen from above', m='none': {'variety': {'structure': s, 'ending': e, 'look': l, 'music': m}}
    old = [('d', V('ladder', 'a or b')), ('d', V('versus')), ('d', V('ladder'))]
    check('variety: missing block caught', len(va.story_problems({}, [])) == 1)
    check('variety: same structure as the last video caught', va.story_problems(V('ladder', l='deep sea, slow fall'), old) != [])
    check('variety: second "A or B?" in 3 videos caught', any('A or B' in p for p in va.story_problems(V('journey', 'a or b', 'deep sea, slow fall'), old)))
    check('variety: a different story passes', va.story_problems(V('journey', 'fact', 'deep sea, slow fall'), old) == [])
    tune = [('d', V('ladder', m='lofi seed 7'))]
    check('variety: same music as a recent video caught', len(va.story_problems(V('journey', l='deep sea, slow fall', m='Lofi, seed 7'), tune)) == 1)
    check('variety: new music passes, missing music caught', va.story_problems(V('journey', l='deep sea, slow fall', m='lofi seed 8'), tune) == []
          and len(va.story_problems(V('journey', l='deep sea, slow fall', m=''), tune)) == 1)
    check('variety: fourth Short of the same length caught', va.length_problems(26.2, [26, 26, 25, 26]) and not va.length_problems(31, [26, 26, 26]))
    check('variety: 1 second apart is still the same length', va.length_problems(26, [25, 25, 25, 26, 34]) and not va.length_problems(28, [26, 26, 25, 26]))
    check('variety: thumbnail-only folder is skipped', va.problems('x', {'channel': 'scalescope', 'title': 't', 'video_id': 'a'}) == [])
    a, b = os.path.join(tmp, 'a.png'), os.path.join(tmp, 'b.png')
    im = Image.linear_gradient('L').convert('RGB'); im.save(a); im.transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(b)
    check('variety: same cover found, other cover not', va.cover_likeness(a, a)[0] > .99 and va.cover_likeness(a, b)[0] < .1)
    money = [('2026-12-20', 'A Penny Doubled Daily vs $1 Million: Which Wins?'), ('2026-12-21', 'How Long to Count $1 Trillion?')]
    check('ScaleScope: third money sum in a row blocked', cr.shape_problems('How Tall Is $1 Billion?', 'scalescope', money) != [])
    check('ScaleScope: another subject passes', cr.shape_problems('Blue Whale vs Megalodon: Who Is Bigger?', 'scalescope', money) == [])
    v = {'id': 'x', 'status': {'privacyStatus': 'private', 'publishAt': '2026-12-30T17:00:00Z', 'uploadStatus': 'processed', 'containsSyntheticMedia': True}}
    check('channel care: private stops the schedule, keeps the AI label', cc.private_body(v)['status'] == {'privacyStatus': 'private', 'containsSyntheticMedia': True})
    import ai_disclose as ad
    sent, keep = {}, ad._req
    def fake(method, url, data=None, headers=None, **k):
        st = {'privacyStatus': 'private', 'publishAt': '2026-12-30T17:00:00Z', 'uploadStatus': 'processed', 'license': 'youtube'}
        if method == 'PUT':
            sent.update(json.loads(data)['status']); return 200, {}, json.dumps({'status': sent}).encode()
        return 200, {}, json.dumps({'items': [{'status': st, 'snippet': {'title': 't'}}]}).encode()
    ad._req = fake
    try:
        ok = ad.set_ai_on(type('Y', (), {'_auth': lambda self, h=None: h or {}})(), 'x')
    finally:
        ad._req = keep
    check('AI label: on, schedule and license stay', ok and sent == {'privacyStatus': 'private', 'publishAt': '2026-12-30T17:00:00Z', 'license': 'youtube', 'containsSyntheticMedia': True})
    ch = {'id': 'c', 'brandingSettings': {'channel': {'title': 'T', 'keywords': 'k', 'description': 'old'}, 'image': {'bannerExternalUrl': 'u'}}}
    new = cc.about_body(ch, 'new')['brandingSettings']
    check('channel care: About changes, name + banner stay', new == {'channel': {'title': 'T', 'keywords': 'k', 'description': 'new'}, 'image': {'bannerExternalUrl': 'u'}})


def upload_gate_tests(tmp):
    """The upload itself must refuse a video that breaks the rules, before it talks to YouTube."""
    d = os.path.join(tmp, 'bad_upload'); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'video.mp4'), 'wb').write(b'x')
    json.dump({'channel': 'desertcropsworld', 'title': '\U0001F631 Egg #shorts', 'description': 'x'},
              open(os.path.join(d, 'info.json'), 'w'))
    r = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'upload_ready.py'), d], capture_output=True, text=True)
    out = r.stdout + r.stderr
    check('upload refuses a video that breaks the rules', r.returncode != 0 and 'NOT UPLOADED' in out and 'emoji in the title' in out
          and 'list the sources' in out and '"hook"' in out)


def decisions_tests():
    import decisions
    now = dt.datetime(2027, 1, 2, 12, tzinfo=dt.timezone.utc)
    p = lambda st, cd=None: ' '.join(decisions.video_problems({'status': st, 'contentDetails': cd or {}}, now))
    check('decisions: a normal video has no problem', p({'uploadStatus': 'processed', 'privacyStatus': 'public', 'containsSyntheticMedia': True}) == '')
    check('decisions: rejected', 'copyright' in p({'uploadStatus': 'rejected', 'rejectionReason': 'copyright'}))
    check('decisions: blocked + 18+', all(x in p({}, {'regionRestriction': {'blocked': ['DE', 'US']}, 'contentRating': {'ytRating': 'ytAgeRestricted'}}) for x in ('2 countries', '18+')))
    check('decisions: made for kids by YouTube', 'kids' in p({'madeForKids': True, 'selfDeclaredMadeForKids': False}))
    check('decisions: missed schedule', 'still private' in p({'privacyStatus': 'private', 'publishAt': '2027-01-01T10:00:00Z'}) and p({'privacyStatus': 'private', 'publishAt': '2027-01-03T10:00:00Z'}) == '')
    gone = decisions.compare({'a': {'title': 'A', 'privacy': 'public'}, 'b': {'title': 'B', 'privacy': 'public'}}, {'b': {'title': 'B', 'privacy': 'private'}})
    check('decisions: gone / no longer public is noticed', len(gone) == 2)


def measured_tests(tmp):
    """Finished files are measured: the same track under another voice is found, another track is not; a number needs a source."""
    import fact_check, same_check, content_rules
    import numpy as np
    rng = np.random.default_rng(1)
    def tune(seed):
        r = np.random.default_rng(seed); t = np.arange(8000 * 2) / 8000
        return np.concatenate([sum(np.sin(2 * np.pi * f * t + r.random()) for f in r.uniform(110, 1500, 4)) for _ in range(8)])
    def wav(name, music):
        p = os.path.join(tmp, name)
        voice = rng.normal(0, 1, len(music)) * (1 + np.sin(np.arange(len(music)) / 900)) * 4
        x = ((music + voice) / 40 * 20000).clip(-32000, 32000).astype('<i2')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '8000', '-ac', '1', '-i', '-', p], input=x.tobytes(), check=True)
        return same_check.sound(p)
    a, b, c = wav('m1.wav', tune(1)), wav('m2.wav', tune(1)), wav('m3.wav', tune(2))
    check('same_check: same tune under another voice is found', same_check.sound_likeness(a, b)[0] >= same_check.VOICE)
    check('same_check: another tune passes', same_check.sound_likeness(a, c)[0] < same_check.VOICE)
    tl = os.path.join(tmp, 'tl.json')
    json.dump([{'start': 0, 'sents': [{'text': "A day there is longer than two of its years."}, {'text': 'Look at it.'}]}], open(tl, 'w'))
    i = {'timeline': tl, 'facts': [{'say': 'look at', 'source': 'https://nasa.gov/x'}]}
    check('fact_check: a line without a source is named', any('longer than two' in p for p in fact_check.problems(i)))
    i['facts'].append({'say': 'longer than two of its years', 'source': 'https://science.nasa.gov/mercury/facts'})
    check('fact_check: with a source it passes', fact_check.problems(i) == [])
    check('fact_check: a made-up source text is refused', bool(fact_check.problems({**i, 'facts': [{'say': 'longer than two of its years', 'source': 'NASA'}]})))
    rows = [('explainerwithmr', '2027-01-01', 'Your Speed Doubles Every Second')]
    check('content_rules: same idea on our other channel is blocked', bool(content_rules.other_channel_problems('What If Your Speed Doubles Every Second?', 'scalescope', '2027-01-05', rows))
          and not content_rules.other_channel_problems('Whose Egg Is Biggest?', 'scalescope', '2027-01-05', rows))


def lock_tests():
    import agent, fact_check, io, urllib.error
    def opener(req, timeout=0):
        code = {'gone': 404, 'robot': 403}.get(req.full_url.rsplit('/', 1)[1])
        if code:
            raise urllib.error.HTTPError(req.full_url, code, '', {}, None)
        return io.BytesIO(b'ok')
    bad = fact_check.dead_links({'facts': [{'source': f'https://a.org/{x}'} for x in ('gone', 'robot', 'fine')]}, opener)
    check('lock: a source page that does not exist is refused, a blocked robot is not', len(bad) == 1 and 'gone' in bad[0])
    here = os.path.dirname(os.path.abspath(__file__))
    r = subprocess.run([sys.executable, os.path.join(here, 'start_rules.py')], capture_output=True, text=True)
    hook = json.load(open(os.path.join(here, '..', '.claude', 'settings.json')))['hooks']['SessionStart'][0]['hooks'][0]['command']
    check('lock: every chat gets the binding list at the start', r.returncode == 0 and 'BINDING FOR EVERY CHAT' in r.stdout and 'start_rules.py' in hook)
    check('lock: the old agent cannot upload to our channels', all(agent.locked(k) for k in ('explainerwithmr', 'explainerwithmr_shorts', 'scalescope', 'neonpulse2d')))


def index_tests():
    """docs/STUDIO_INDEX.md is the one place for everything: its paths exist, and no skill or tool is missing."""
    import re
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    text = open(os.path.join(root, 'docs', 'STUDIO_INDEX.md'), encoding='utf-8').read()
    other_branch = ('channels/ExplainX-T7P/', 'reels/PLAYBOOK.md', 'reels/LOG.md', 'retention/')
    paths = [p for p in re.findall(r'`((?:\.claude|\.github|docs|studio_agent|channel-plan|research|remotion|night_studio|reels|channels)/[^`<> ]*)`', text)]
    gone = [p for p in paths if not p.startswith(other_branch) and not os.path.exists(os.path.join(root, p))]
    check(f'studio index: every path exists {gone}', len(paths) > 20 and not gone)
    skills = [s for s in os.listdir(os.path.join(root, '.claude', 'skills')) if f'`{s}`' not in text and f'/{s}/' not in text]
    check(f'studio index: every skill is listed {skills}', not skills)
    setup = open(os.path.join(root, '.claude', 'skills', 'studio-tools', 'scripts', 'setup.sh'), encoding='utf-8').read()
    tools = [t for t in re.findall(r'^  ([a-z]+)\) ', setup, re.M) if t != 'all' and f'`{t}`' not in text]
    check(f'studio index: every studio tool is listed {tools}', not tools)


def facebook_tests():
    import facebook as fb
    env = {'FB_SECRETS': json.dumps({'FB_PAGE_ID_DIY': '111', 'FB_PAGE_TOKEN_DIY': 'tok', 'FB_PAGE_ID_NATURE': '222',
                                     'YT_CLIENT_ID': 'x'}), 'FB_PAGE_TOKEN_NATURE': 'tok2'}
    pages = fb.pages_from_env(env)
    check('facebook: pages found from secrets JSON + env', pages == {'DIY': {'id': '111', 'token': 'tok'},
                                                                    'NATURE': {'id': '222', 'token': 'tok2'}})
    check('facebook: missing token reported', 'missing' in fb.check_page('X', {'id': '1'})['problem'])
    check('facebook: >3 hashtags refused', fb.description_problems('a #a #b #c #d') != [])
    check('facebook: schedule time in range ok', fb.publish_time('2026-12-20T14:00:00Z', now=1797660000) > 0)
    try:
        fb.publish_time('2026-12-19T00:00:00Z', now=1797660000); ok = False
    except SystemExit:
        ok = True
    check('facebook: schedule time in the past refused', ok)
    check('facebook: normal description ok', fb.description_problems('Candle from jar wax. #diy #candle') == [])
    # stats with a fake Graph API (no network)
    def fake(method, url, params=None, data=None, headers=None):
        if url.endswith('/video_reels'):
            return {'data': [{'id': '9', 'description': 'Why is the sky dark?\nSources...', 'created_time': '2026-12-19T14:00:00+0000',
                              'permalink_url': '/reel/9/', 'length': 29.97, 'likes': {'summary': {'total_count': 4}},
                              'comments': {'summary': {'total_count': 1}}}]}
        if url.endswith('/video_insights'):
            m = params['metric']
            if m == 'blue_reels_play_count':
                raise fb.FacebookError('HTTP 400: (#100) The value must be a valid insights metric')
            vals = {'fb_reels_total_plays': 120, 'post_video_avg_time_watched': 12400}
            return {'data': [{'name': m, 'values': [{'value': vals[m]}]}]} if m in vals else {'data': []}
        return {'name': 'Science Wonders ', 'followers_count': 3, 'fan_count': 2, 'link': 'https://fb/p'}
    real, fb._call = fb._call, fake
    try:
        r = fb.page_stats('1', {'id': '5', 'token': 't'})
        md = fb.stats_markdown([r, {'key': '2', 'error': 'HTTP 400: bad'}], today='2026-12-20')
    finally:
        fb._call = real
    check('facebook stats: reel plays, avg watch, likes read',
          r['reels'][0]['plays'] == 120 and r['reels'][0]['avg_watch_s'] == 12.4 and r['reels'][0]['likes'] == 4
          and r['reels'][0]['link'] == 'https://www.facebook.com/reel/9/')
    check('facebook stats: markdown has page + reel row + error',
          'Science Wonders (Page 1)' in md and '| 120 |' in md and 'Could not read this Page' in md)


if __name__ == '__main__':
    tmp = tempfile.mkdtemp()
    start_mock()
    unit_tests(tmp)
    rules_tests()
    variety_tests(tmp)
    facebook_tests()
    upload_tests(tmp)
    upload_gate_tests(tmp)
    decisions_tests()
    index_tests()
    lock_tests()
    measured_tests(tmp)
    muse_tests(tmp)
    omniroute_tests()
    if '--render' in sys.argv:
        models = sys.argv[sys.argv.index('--render') + 1] if len(sys.argv) > sys.argv.index('--render') + 1 else os.path.expanduser('~/.cache/kokoro')
        render_test(tmp, models)
    print('ALL TESTS PASSED')
