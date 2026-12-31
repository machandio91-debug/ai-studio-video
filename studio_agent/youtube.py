"""
Minimal YouTube Data API v3 client (standard library only).

- refreshes an OAuth access token from a stored refresh token
- checks WHICH channel the token belongs to (so a video never goes to the wrong channel)
- resumable video upload + custom thumbnail

All endpoints can be pointed at a mock server for tests with the env vars
YT_TOKEN_URL, YT_API_BASE and YT_UPLOAD_BASE.
"""
import json, os, time, urllib.error, urllib.parse, urllib.request

TOKEN_URL = os.environ.get('YT_TOKEN_URL', 'https://oauth2.googleapis.com/token')
API = os.environ.get('YT_API_BASE', 'https://www.googleapis.com/youtube/v3')
UPLOAD = os.environ.get('YT_UPLOAD_BASE', 'https://www.googleapis.com/upload/youtube/v3')
CHUNK = 8 * 1024 * 1024


class YouTubeError(RuntimeError):
    pass


def _req(method, url, data=None, headers=None, timeout=120):
    req = urllib.request.Request(url, data=data, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


class YouTube:
    def __init__(self, client_id, client_secret, refresh_token, log=print):
        if not (client_id and client_secret and refresh_token):
            raise YouTubeError('missing YT_CLIENT_ID / YT_CLIENT_SECRET / refresh token')
        self.cid, self.secret, self.refresh = client_id, client_secret, refresh_token
        self.token = None
        self.log = log

    # ------------------------------------------------------------------ auth
    def access_token(self):
        if self.token:
            return self.token
        body = urllib.parse.urlencode({'client_id': self.cid, 'client_secret': self.secret,
                                       'refresh_token': self.refresh, 'grant_type': 'refresh_token'}).encode()
        code, _, raw = _req('POST', TOKEN_URL, body, {'Content-Type': 'application/x-www-form-urlencoded'})
        if code != 200:
            raise YouTubeError(f'token refresh failed (HTTP {code}): {raw[:300]!r}. '
                               'If this keeps happening, make a new refresh token (see README step 4).')
        self.token = json.loads(raw)['access_token']
        return self.token

    def _auth(self, extra=None):
        h = {'Authorization': f'Bearer {self.access_token()}'}
        h.update(extra or {})
        return h

    # --------------------------------------------------------------- channel
    def my_channel(self):
        code, _, raw = _req('GET', f'{API}/channels?part=snippet&mine=true', headers=self._auth())
        if code != 200:
            raise YouTubeError(f'could not read channel (HTTP {code}): {raw[:300]!r}')
        items = json.loads(raw).get('items') or []
        if not items:
            raise YouTubeError('this Google account has no YouTube channel')
        it = items[0]
        return {'id': it['id'], 'title': it['snippet'].get('title', ''),
                'handle': it['snippet'].get('customUrl', '')}

    def verify_channel(self, expected_id='', expected_handle=''):
        ch = self.my_channel()
        ok_id = not expected_id or ch['id'] == expected_id
        h = (ch['handle'] or '').lstrip('@').lower()
        ok_handle = not expected_handle or h == expected_handle.lstrip('@').lower()
        if expected_id and ok_id and not ok_handle:
            # The channel ID never changes; a handle can be renamed. Trust the ID.
            self.log(f"note: handle is now {ch['handle']} (config says {expected_handle}); "
                     'channel ID matches, continuing. Update "handle" in channels.json.')
            ok_handle = True
        if not (ok_id and ok_handle):
            raise YouTubeError(f"WRONG CHANNEL: token belongs to {ch['title']} ({ch['handle']}, {ch['id']}), "
                               f"expected {expected_handle or ''} {expected_id or ''}. Nothing was uploaded.")
        return ch

    # -------------------------------------------------------------- comments
    def privacy(self, ids):
        """{id: privacyStatus} ('public', 'private', 'unlisted'); missing ids are left out."""
        q = urllib.parse.quote(','.join(ids))
        code, _, raw = _req('GET', f'{API}/videos?part=status&id={q}', headers=self._auth())
        if code != 200:
            raise YouTubeError(f'could not read videos (HTTP {code}): {raw[:300]!r}')
        return {it['id']: it['status'].get('privacyStatus') for it in json.loads(raw).get('items') or []}

    def has_my_comment(self, video_id, channel_id):
        """True if this channel already left a top-level comment on the video (so we never post twice)."""
        code, _, raw = _req('GET', f'{API}/commentThreads?part=snippet&maxResults=100&videoId={video_id}',
                            headers=self._auth())
        if code != 200:
            raise YouTubeError(f'could not read comments of {video_id} (HTTP {code}): {raw[:300]!r}')
        for it in json.loads(raw).get('items') or []:
            top = it['snippet']['topLevelComment']['snippet']
            if (top.get('authorChannelId') or {}).get('value') == channel_id:
                return True
        return False

    def post_comment(self, video_id, text):
        """Top-level comment as the channel (needs the youtube.force-ssl scope). Returns the comment id.
        The YouTube API cannot PIN a comment: the owner pins it in the app (3 dots > Pin)."""
        body = {'snippet': {'videoId': video_id, 'topLevelComment': {'snippet': {'textOriginal': text}}}}
        code, _, raw = _req('POST', f'{API}/commentThreads?part=snippet', json.dumps(body).encode(),
                            self._auth({'Content-Type': 'application/json'}))
        if code not in (200, 201):
            raise YouTubeError(f'could not comment on {video_id} (HTTP {code}): {raw[:300]!r}')
        return json.loads(raw)['id']

    # ---------------------------------------------------------------- upload
    def upload(self, path, title, description, tags, category_id='27', privacy='private',
               made_for_kids=False, ai_disclosure=True, publish_at=None, language='en'):
        size = os.path.getsize(path)
        status = {'privacyStatus': privacy, 'selfDeclaredMadeForKids': bool(made_for_kids)}
        if ai_disclosure:
            status['containsSyntheticMedia'] = True
        if publish_at:                       # YouTube only schedules private videos
            status['privacyStatus'] = 'private'; status['publishAt'] = publish_at
        meta = {'snippet': {'title': title[:100], 'description': description[:4900],
                            'tags': tags[:30], 'categoryId': str(category_id),
                            'defaultLanguage': language, 'defaultAudioLanguage': language},
                'status': status}
        url = f'{UPLOAD}/videos?uploadType=resumable&part=snippet,status'
        hdr = self._auth({'Content-Type': 'application/json; charset=UTF-8',
                          'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)})
        code, headers, raw = _req('POST', url, json.dumps(meta).encode(), hdr)
        if code == 400 and ai_disclosure and b'containsSyntheticMedia' in raw:
            self.log('  note: API rejected the AI-disclosure field; retrying without it. Tick it in YouTube Studio.')
            return self.upload(path, title, description, tags, category_id, privacy, made_for_kids, False, publish_at, language)
        if code != 200:
            raise YouTubeError(f'upload start failed (HTTP {code}): {raw[:400]!r}')
        session = headers.get('Location') or headers.get('location')
        if not session:
            raise YouTubeError('upload start returned no session URL')
        sent = 0; tries = 0
        with open(path, 'rb') as f:
            while True:
                f.seek(sent)
                chunk = f.read(CHUNK)
                end = sent + len(chunk) - 1
                h = self._auth({'Content-Length': str(len(chunk)), 'Content-Type': 'video/mp4',
                                'Content-Range': f'bytes {sent}-{end}/{size}'})
                code, headers, raw = _req('PUT', session, chunk, h, timeout=600)
                if code in (200, 201):
                    vid = json.loads(raw)['id']
                    self.log(f'  uploaded 100%  video id {vid}')
                    return vid
                if code == 308:
                    rng = headers.get('Range') or headers.get('range')
                    sent = int(rng.split('-')[1]) + 1 if rng else 0
                    self.log(f'  uploaded {100 * sent // size}%'); tries = 0
                    continue
                if code >= 500 and tries < 5:
                    tries += 1; time.sleep(2 ** tries); continue
                raise YouTubeError(f'upload failed (HTTP {code}): {raw[:400]!r}')

    def _json(self, method, path, body=None):
        code, _, raw = _req(method, f'{API}/{path}', json.dumps(body).encode() if body else None,
                            self._auth({'Content-Type': 'application/json'} if body else None))
        if code not in (200, 201):
            raise YouTubeError(f'{method} {path.split("?")[0]} failed (HTTP {code}): {raw[:300]!r}')
        return json.loads(raw)

    def add_captions(self, video_id, srt_bytes, language='en'):
        """Our own subtitles. YouTube's automatic track does not count; our track is never added twice."""
        for it in self._json('GET', f'captions?part=snippet&videoId={video_id}').get('items') or []:
            if it['snippet'].get('trackKind') != 'asr' and it['snippet'].get('language') == language:
                return 'already there'
        meta = {'snippet': {'videoId': video_id, 'language': language, 'name': '', 'isDraft': False}}
        b = 'captions-boundary-7f3a'
        data = (f'--{b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{json.dumps(meta)}\r\n'
                f'--{b}\r\nContent-Type: application/octet-stream\r\n\r\n').encode() + srt_bytes + f'\r\n--{b}--\r\n'.encode()
        code, _, raw = _req('POST', f'{UPLOAD}/captions?uploadType=multipart&part=snippet', data,
                            self._auth({'Content-Type': f'multipart/related; boundary={b}'}))
        if code not in (200, 201):
            raise YouTubeError(f'captions not added (HTTP {code}): {raw[:300]!r}')
        return 'ADDED'

    def add_to_playlist(self, video_id, title, description=''):
        """Adds the video to our playlist with this title; makes the (public) playlist the first time. Never adds twice."""
        pid, page = None, ''
        while not pid:
            r = self._json('GET', 'playlists?part=snippet&mine=true&maxResults=50' + (f'&pageToken={page}' if page else ''))
            pid = next((i['id'] for i in r.get('items') or [] if i['snippet']['title'].strip().lower() == title.strip().lower()), None)
            page = r.get('nextPageToken')
            if not page:
                break
        if pid:
            if self._json('GET', f'playlistItems?part=snippet&playlistId={pid}&videoId={video_id}').get('items'):
                return 'already in it'
        else:
            pid = self._json('POST', 'playlists?part=snippet,status', {
                'snippet': {'title': title, 'description': description, 'defaultLanguage': 'en'}, 'status': {'privacyStatus': 'public'}})['id']
        for wait in (3, 6, 12, 0):      # several adds in a row: YouTube sometimes answers 409 although the video is not in the list
            try:
                self._json('POST', 'playlistItems?part=snippet', {
                    'snippet': {'playlistId': pid, 'resourceId': {'kind': 'youtube#video', 'videoId': video_id}}})
                break
            except YouTubeError as e:
                if 'HTTP 409' not in str(e) or not wait:
                    raise
                time.sleep(wait)
                if self._json('GET', f'playlistItems?part=snippet&playlistId={pid}&videoId={video_id}').get('items'):
                    break
        return f'ADDED https://www.youtube.com/playlist?list={pid}'

    def set_watermark(self, channel_id, png_path):
        """Channel-wide video watermark (150x150 PNG), shown for the whole video. Long videos only: Shorts do not show it."""
        meta = {'timing': {'type': 'offsetFromStart', 'offsetMs': '0'}, 'position': {'type': 'corner', 'cornerPosition': 'topRight'}}
        b = 'neon-watermark-boundary'
        data = (f'--{b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{json.dumps(meta)}\r\n'
                f'--{b}\r\nContent-Type: image/png\r\n\r\n').encode() + open(png_path, 'rb').read() + f'\r\n--{b}--\r\n'.encode()
        code, _, raw = _req('POST', f'{UPLOAD}/watermarks/set?channelId={channel_id}&uploadType=multipart', data,
                            self._auth({'Content-Type': f'multipart/related; boundary={b}'}))
        if code not in (200, 204):
            raise YouTubeError(f'watermark not set (HTTP {code}): {raw[:400]!r}')

    def set_captions(self, video_id, srt_path, language='en', name='English'):
        """Upload a subtitle file (.srt) as a caption track (needs the youtube.force-ssl scope)."""
        meta = {'snippet': {'videoId': video_id, 'language': language, 'name': name, 'isDraft': False}}
        b = 'caption-boundary'
        data = (f'--{b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{json.dumps(meta)}\r\n'
                f'--{b}\r\nContent-Type: application/octet-stream\r\n\r\n').encode() + open(srt_path, 'rb').read() + f'\r\n--{b}--\r\n'.encode()
        code, _, raw = _req('POST', f'{UPLOAD}/captions?part=snippet&uploadType=multipart', data,
                            self._auth({'Content-Type': f'multipart/related; boundary={b}'}))
        if code not in (200, 201):
            self.log(f'  subtitles not added (HTTP {code}): {raw[:300]!r}')
            return False
        return True

    def set_thumbnail(self, video_id, jpg_path):
        data = open(jpg_path, 'rb').read()
        code, _, raw = _req('POST', f'{UPLOAD}/thumbnails/set?videoId={video_id}&uploadType=media', data,
                            self._auth({'Content-Type': 'image/jpeg', 'Content-Length': str(len(data))}))
        if code != 200:
            # Custom thumbnails need a phone-verified channel; the video is still fine without it.
            self.log(f'  thumbnail not set (HTTP {code}). Verify the channel by phone in YouTube Studio to allow custom thumbnails.')
            return False
        return True
