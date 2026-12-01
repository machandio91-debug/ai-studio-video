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
    ch = cfg['channels']['explainerwithmr']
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
    ok, notes = agent.quality_check(p, cfg['channels']['scalescope'])
    check('clickbait title rejected, honest option chosen', ok and p['title'] == 'Why Rent Keeps Rising Faster Than Pay')
    check('links removed from description', 'http' not in p['description'])
    check('finance disclaimer added', agent.DISCLAIMER in p['scenes'][-1]['narration'])
    d = agent.build_description(p, cfg['channels']['scalescope'], [{'start': 0, 'title': 'A'}, {'start': 75, 'title': 'B'}])
    check('description has chapters + disclaimer', '0:00 A' in d and '1:15 B' in d and agent.DISCLAIMER in d)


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
    code = ("import sys,agent,json;agent.STATE=sys.argv[1];c=agent.load_config();c['channels']['explainerwithmr']['minutes']=0.2;"
            "agent.load_config=lambda *a:c;sys.argv=['agent','run','--channel','explainerwithmr','--force','--project',sys.argv[2],'--out',sys.argv[3],'--models',sys.argv[4]];agent.main()")
    r = subprocess.run([sys.executable, '-c', code, os.path.join(cfgdir, 'state'), pp, out, models], cwd=HERE, env=env)
    check('end-to-end run exits OK', r.returncode == 0)
    st = json.load(open(os.path.join(cfgdir, 'state', 'explainerwithmr.json')))
    check('memory saved with video id', st['videos'][-1]['video_id'] == 'VID123' and st['videos'][-1]['status'] == 'uploaded')
    check('thumbnail uploaded', UPLOADED.get('thumb', 0) > 10000)
    mp4s = [os.path.join(dp, f) for dp, _, fs in os.walk(out) for f in fs if f.endswith('.mp4') and '_work' not in dp]
    check('final mp4 exists', bool(mp4s))
    shutil.copy(mp4s[0], os.path.join(HERE, '..', 'agent_test_video.mp4'))
    shutil.copy([os.path.join(dp, f) for dp, _, fs in os.walk(out) for f in fs if f == 'thumbnail.jpg'][0], os.path.join(HERE, '..', 'agent_test_thumbnail.jpg'))


if __name__ == '__main__':
    tmp = tempfile.mkdtemp()
    start_mock()
    unit_tests(tmp)
    upload_tests(tmp)
    if '--render' in sys.argv:
        models = sys.argv[sys.argv.index('--render') + 1] if len(sys.argv) > sys.argv.index('--render') + 1 else os.path.expanduser('~/.cache/kokoro')
        render_test(tmp, models)
    print('ALL TESTS PASSED')
