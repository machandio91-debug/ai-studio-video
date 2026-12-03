"""
Optional Meta Muse video clips for Studio Agent, through a self-hosted muse2api bridge
(https://github.com/bynne2602/muse2api, MIT).

IMPORTANT: muse2api is unofficial. It drives the muse.ai web app with your account's
browser session. Meta may not allow that and could limit or block the account.
Use a separate Meta/muse.ai account for it, never your main one.

How it is used: before rendering, the agent asks Muse for one ~10 s clip per shot
(up to muse_max_clips) and saves them where Night Studio's pipeline looks for clips.
Remaining shots reuse Muse clips from the same scene, so the whole video keeps one
look. If muse2api is not reachable, nothing is generated and the channel's normal
engine (anim2d) is used instead.

Env: MUSE2API_BASE_URL (e.g. https://your-tunnel.example.com), MUSE2API_KEY
"""
import base64, json, os, shutil, time, urllib.error, urllib.request

POLL = float(os.environ.get('MUSE_POLL_SECONDS', 5))
DEADLINE = 20 * 60
TEXT_ONLY = '仅返回文本'          # muse2api's marker for "Muse replied with text, no media"


class MuseError(RuntimeError):
    pass


class Muse:
    def __init__(self, base=None, key=None, log=print):
        self.base = (base or os.environ.get('MUSE2API_BASE_URL', '')).rstrip('/')
        self.key = key or os.environ.get('MUSE2API_KEY', '')
        self.log = log

    def configured(self):
        return bool(self.base and self.key)

    def _req(self, method, path, body=None, timeout=60, raw=False):
        url = path if path.startswith('http') else self.base + path
        data = json.dumps(body).encode() if body is not None else None
        h = {'Authorization': f'Bearer {self.key}'}
        if data:
            h['Content-Type'] = 'application/json'
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, method=method, headers=h), timeout=timeout) as r:
                b = r.read()
        except urllib.error.HTTPError as e:
            raise MuseError(f'muse2api {method} {path} -> HTTP {e.code}: {e.read()[:300]!r}')
        except Exception as e:
            raise MuseError(f'muse2api not reachable: {e}')
        return b if raw else json.loads(b)

    def healthy(self):
        """True when the bridge is up and has at least one signed-in account."""
        if not self.configured():
            return False
        try:
            h = self._req('GET', '/readyz', timeout=10)
            return bool(h.get('accounts')) and str(h.get('status', 'ok')).lower() not in ('error', 'down', 'failed')
        except MuseError as e:
            self.log(f'  Muse not available: {e}')
            return False

    def video(self, prompt, out_path, aspect='16:9', seconds=10, first_frame=None):
        body = {'prompt': prompt, 'aspect_ratio': aspect, 'duration': seconds}
        if first_frame:
            body['reference_image'] = 'data:image/jpeg;base64,' + base64.b64encode(open(first_frame, 'rb').read()).decode()
        created = self._req('POST', '/v1/videos', body)
        tid = created.get('task_id') or created.get('id')
        if not tid:
            raise MuseError(f'no task id in {created}')
        end = time.time() + DEADLINE
        while time.time() < end:
            t = self._req('GET', f'/v1/videos/{tid}')
            if t.get('status') == 'completed':
                url = (t.get('video') or {}).get('url') or t.get('url')
                if not url:
                    raise MuseError('completed without a video url')
                data = self._req('GET', url if url.startswith('http') else url, raw=True, timeout=180)
                open(out_path, 'wb').write(data)
                return out_path
            if t.get('status') == 'failed':
                err = t.get('error', '')
                if TEXT_ONLY in err:
                    raise MuseError('Muse refused this prompt (replied with text only)')
                raise MuseError(f'Muse failed: {err[:200]}')
            time.sleep(POLL)
        raise MuseError('timed out waiting for Muse')


# ------------------------------------------------------------------ prompts
CAMERA = ['slow push-in', 'gentle pan from left to right', 'slow pull-back reveal', 'steady locked-off shot',
          'smooth tracking shot', 'slow orbit around the subject']


def shot_prompt(shot, scene_title, ch, idx):
    """Six-part shot prompt (format / subject+action / setting / camera / sound / restrictions)."""
    style = ch.get('muse_style', 'cinematic documentary look, natural light, rich detail')
    return (f"10-second {ch.get('aspect', '16:9')} video.\n"
            f"Subject and action: {shot}.\n"
            f"Context: part of a YouTube explainer chapter called '{scene_title}'.\n"
            f"Camera: {CAMERA[idx % len(CAMERA)]}, one continuous shot, no cuts.\n"
            f"Look: {style}.\n"
            "Sound: natural ambient sound only, no music, no speech.\n"
            "Restrictions: no on-screen text, no captions, no logos, no watermarks, no real famous people, "
            "nobody talking to the camera.")


def make_clips(project, work, ch, log=print, muse=None):
    """Fill <work>/clips with Muse clips. Returns number of new Muse clips (0 = Muse not used)."""
    muse = muse or Muse(log=log)
    if not muse.healthy():
        log('  Muse engine skipped: muse2api not configured/reachable or no signed-in account. Using normal engine.')
        return 0
    clip_dir = os.path.join(work, 'clips'); os.makedirs(clip_dir, exist_ok=True)
    cap = int(ch.get('muse_max_clips', 24))
    slots = [(i, j, shot, sc.get('title', '')) for i, sc in enumerate(project['scenes']) for j, shot in enumerate(sc['shots'])]
    # spread the clip budget over all scenes: first shot of every scene first, then second shots, ...
    order = sorted(range(len(slots)), key=lambda k: (slots[k][1], slots[k][0]))
    made = {}; new = 0; fails = 0
    for k in order:
        i, j, shot, title = slots[k]
        path = os.path.join(clip_dir, f's{i:02d}_{j:02d}.mp4')
        if os.path.exists(path):
            made[k] = path; continue
        if new >= cap or fails >= 3:
            continue
        log(f'  Muse clip {new + 1}/{min(cap, len(slots))}: scene {i + 1} shot {j + 1}')
        try:
            muse.video(shot_prompt(shot, title, ch, k), path, ch.get('aspect', '16:9'))
            made[k] = path; new += 1; fails = 0
        except MuseError as e:
            fails += 1; log(f'   failed: {e}')
    if not made:
        log('  Muse produced no clips; using normal engine.')
        return 0
    # fill every empty slot with a Muse clip (same scene if possible) so the video keeps one look
    by_scene = {}
    for k, p in made.items():
        by_scene.setdefault(slots[k][0], []).append(p)
    pool = list(made.values())
    for k, (i, j, _, _) in enumerate(slots):
        path = os.path.join(clip_dir, f's{i:02d}_{j:02d}.mp4')
        if not os.path.exists(path):
            src = (by_scene.get(i) or pool)[(j + k) % len(by_scene.get(i) or pool)]
            shutil.copy(src, path)
    log(f'  Muse: {new} new clips, {len(slots) - len(made)} shots reuse clips from the same scene')
    return new
