"""
Upload a video that was made by hand (not by the daily agent) to the right channel, PRIVATE.

Folder layout (ready/<name>/):
  video.mp4        the finished video
  thumbnail.jpg    optional custom thumbnail
  info.json        {"channel": "explainerwithmr", "title": "...", "description": "...",
                    "tags": [...], "ai_disclosure": false,
                    "publish_at": "2026-12-03T15:00:00Z"}   # optional: YouTube publishes it then (stays private until)

Run by .github/workflows/upload-ready.yml, or locally:
  python studio_agent/upload_ready.py ready/<name> [--dry-run]
"""
import argparse, datetime as dt, json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from youtube import YouTube, YouTubeError
import content_rules

HERE = os.path.dirname(os.path.abspath(__file__))


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('folder')
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args(argv)
    info = json.load(open(os.path.join(a.folder, 'info.json'), encoding='utf-8'))
    video = os.path.join(a.folder, 'video.mp4')
    thumb = os.path.join(a.folder, 'thumbnail.jpg')
    cfg = json.load(open(os.path.join(HERE, 'channels.json'), encoding='utf-8'))['channels']
    name = info['channel']
    if name not in cfg:
        raise SystemExit(f'unknown channel {name!r}; choose one of {sorted(cfg)}')
    ch = cfg[name]
    if not os.path.exists(video):
        raise SystemExit(f'missing {video}')
    print(f"channel: {ch['handle']}\ntitle: {info['title']}\nsize: {os.path.getsize(video) / 1e6:.1f} MB")
    rules_check(info, ch, name, video)
    if a.dry_run:
        print('dry run: nothing uploaded'); return
    yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'),
                 os.environ.get(ch['token_secret']))
    got = yt.verify_channel(ch.get('expected_channel_id', ''), ch['handle'])
    print(f"verified channel: {got['title']} {got['handle']}")
    tags = info.get('tags', []) + ([] if info.get('skip_base_tags') else ch.get('base_tags', []))
    vid = yt.upload(video, info['title'], info['description'], tags,
                    category_id=ch.get('category_id', '28'), privacy='private',
                    ai_disclosure=bool(info.get('ai_disclosure', False)),
                    publish_at=info.get('publish_at') or None)
    if os.path.exists(thumb):
        yt.set_thumbnail(vid, thumb)
    when = f" (scheduled to publish {info['publish_at']})" if info.get('publish_at') else ''
    print(f'DONE (private){when}: https://studio.youtube.com/video/{vid}/edit')


def video_seconds(path):
    try:
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                             capture_output=True, text=True, timeout=60).stdout
        return float(out.strip())
    except (OSError, ValueError, subprocess.SubprocessError):
        return None


def rules_check(info, ch, name, video):
    """Anti mass-produced rules (studio_agent/content_rules.py). Stops the upload on any problem."""
    secs = video_seconds(video)
    is_short = secs <= 180 if secs is not None else ch.get('format') == 'short'
    when = info.get('publish_at') or dt.datetime.utcnow().isoformat()
    day = (dt.datetime.fromisoformat(when.replace('Z', '')) + dt.timedelta(hours=5)).date().isoformat()   # PKT day
    tags = info.get('tags', []) + ([] if info.get('skip_base_tags') else ch.get('base_tags', []))
    probs = content_rules.check(info['title'], name, tags, is_short, day) + content_rules.voice_problems()
    warn = content_rules.template_warning(info['title'], name)
    if warn:
        print('warning:', warn)
    if probs:
        raise SystemExit('NOT uploaded (anti mass-produced rules):\n- ' + '\n- '.join(probs)
                         + '\nFix info.json (title / tags / date) or pick another topic.')
    print('rules check: OK')


if __name__ == '__main__':
    try:
        main()
    except YouTubeError as e:
        raise SystemExit(f'YouTube error: {e}')
