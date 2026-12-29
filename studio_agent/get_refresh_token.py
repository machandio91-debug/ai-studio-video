#!/usr/bin/env python3
"""
One-time helper: get a YouTube refresh token for ONE channel (run once per channel).

  python get_refresh_token.py --client-id XXX --client-secret YYY

It prints a Google link. Open it, choose the Gmail of the channel you want, choose the
channel, allow. The browser then goes to http://localhost:8765 and this script prints
the refresh token. Save it as a GitHub secret (see README).
(No PC? Use the OAuth Playground method in README step 4B instead.)
"""
import argparse, http.server, json, threading, urllib.parse, urllib.request

# youtube.force-ssl lets retitle.py / unschedule.py edit titles and schedules of videos already uploaded (added 19 Dec 2026)
SCOPES = ('https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly '
          'https://www.googleapis.com/auth/youtube.force-ssl '
          'https://www.googleapis.com/auth/yt-analytics.readonly')      # retention.py: where viewers leave (29 Dec 2026)
REDIRECT = 'http://localhost:8765'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--client-id', required=True); ap.add_argument('--client-secret', required=True)
    a = ap.parse_args()
    url = 'https://accounts.google.com/o/oauth2/v2/auth?' + urllib.parse.urlencode({
        'client_id': a.client_id, 'redirect_uri': REDIRECT, 'response_type': 'code', 'scope': SCOPES,
        'access_type': 'offline', 'prompt': 'consent select_account'})
    got = {}

    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            got['code'] = (q.get('code') or [''])[0]
            self.send_response(200); self.end_headers()
            self.wfile.write(b'Done. You can close this tab and go back to the terminal.')
            threading.Thread(target=srv.shutdown).start()

        def log_message(self, *a):
            pass

    srv = http.server.HTTPServer(('localhost', 8765), H)
    print('\n1) Open this link in your browser:\n\n' + url + '\n\n2) Pick the Gmail + channel, press Allow.\n')
    srv.serve_forever()
    if not got.get('code'):
        raise SystemExit('no code received')
    body = urllib.parse.urlencode({'code': got['code'], 'client_id': a.client_id, 'client_secret': a.client_secret,
                                   'redirect_uri': REDIRECT, 'grant_type': 'authorization_code'}).encode()
    data = json.loads(urllib.request.urlopen('https://oauth2.googleapis.com/token', body).read())
    if 'refresh_token' not in data:
        raise SystemExit(f'no refresh token returned: {data}')
    print('\nREFRESH TOKEN (keep it secret, paste it into the GitHub secret for this channel):\n')
    print(data['refresh_token'])


if __name__ == '__main__':
    main()
