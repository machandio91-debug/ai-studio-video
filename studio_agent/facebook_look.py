"""Read-only: what do a Page's older Reels look like? Prints captions and views, and a contact sheet (3 frames per Reel) as base64
in the log. Nothing on Facebook changes; links and tokens are never printed.
  FB_* env set, then: python studio_agent/facebook_look.py <page keys, e.g. 2,3> <only Reels before YYYY-MM-DD>"""
import base64, json, os, re, subprocess, sys, tempfile, urllib.request
import facebook as fb


def reels(p, before):
    url, params, out = f"{fb.GRAPH}/{p['id']}/video_reels", {'fields': 'id,description,created_time,length,source',
                                                            'limit': '50', 'access_token': p['token']}, []
    for _ in range(6):
        d = fb._call('GET', url, params)
        out += d.get('data', [])
        after = d.get('paging', {}).get('cursors', {}).get('after')
        if not after or not d.get('paging', {}).get('next'):
            break
        params = dict(params, after=after)
    return [r for r in out if (r.get('created_time') or '')[:10] < before]


def main(keys, before):
    pages = fb.pages_from_env()
    for key in keys.split(','):
        p = pages[key]
        rs = reels(p, before)
        print(f'## page {key}: {len(rs)} older Reels')
        with tempfile.TemporaryDirectory() as td:
            n = 0
            for i, r in enumerate(rs):
                try:
                    views = fb._call('GET', f"{fb.GRAPH}/{r['id']}", {'fields': 'views', 'access_token': p['token']}).get('views')
                except Exception:
                    views = None
                text = re.sub(r'\s+', ' ', r.get('description') or '')[:260]
                print(json.dumps({'n': i, 'date': r['created_time'][:10], 's': round(float(r.get('length') or 0), 1), 'views': views, 'text': text},
                                 ensure_ascii=False))
                mp4 = os.path.join(td, 'v.mp4')
                try:
                    with urllib.request.urlopen(r['source'], timeout=120) as f, open(mp4, 'wb') as o:
                        o.write(f.read())
                    L = max(1.0, float(r.get('length') or 10))
                    for k in (0.1, 0.5, 0.9):
                        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(L * k), '-i', mp4, '-frames:v', '1', '-vf',
                                        'scale=200:356:force_original_aspect_ratio=decrease,pad=204:360:(ow-iw)/2:(oh-ih)/2',
                                        os.path.join(td, f'{n:03d}.jpg')], check=True)
                        n += 1
                    print('   frames ok, sheet row', n // 3 - 1)
                except Exception as e:
                    print('   no frames:', type(e).__name__)
            for part in range(0, n, 36):
                sheet = os.path.join(td, f'sheet{part}.jpg')
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-start_number', str(part), '-i', os.path.join(td, '%03d.jpg'),
                                '-frames:v', '1', '-vf', 'tile=9x4', '-q:v', '5', sheet], check=True)
                b = base64.b64encode(open(sheet, 'rb').read()).decode()
                print(f'SHEET {key} {part}')
                for j in range(0, len(b), 4000):
                    print('B64 ' + b[j:j + 4000])
                print('ENDSHEET')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
