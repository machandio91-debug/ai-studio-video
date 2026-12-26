"""
Upload a video that was made by hand (not by the daily agent) to the right channel, PRIVATE.

Folder layout (ready/<name>/):
  video.mp4        the finished video
  thumbnail.jpg    optional custom thumbnail
  info.json        {"channel": "explainerwithmr", "title": "...", "description": "...",
                    "tags": [...], "ai_disclosure": false,
                    "publish_at": "2026-12-10T22:00:00+05:00"}   # optional: schedule (stays private until then)

Run by .github/workflows/upload-ready.yml, or locally:
  python studio_agent/upload_ready.py ready/<name> [--dry-run]
"""
import argparse, datetime as dt, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from youtube import YouTube, YouTubeError

HERE = os.path.dirname(os.path.abspath(__file__))
PKT = dt.timezone(dt.timedelta(hours=5))


def publish_time(value, now=None):
    """info.json "publish_at" (ISO 8601 with a timezone) -> UTC string for the API, or None.
    Refuses times without a timezone or in the past (YouTube would publish at once)."""
    if not value:
        return None
    t = dt.datetime.fromisoformat(value.replace('Z', '+00:00'))
    if t.tzinfo is None:
        raise SystemExit(f'publish_at needs a timezone, e.g. 2026-12-10T22:00:00+05:00 (got {value!r})')
    now = now or dt.datetime.now(dt.timezone.utc)
    if t <= now + dt.timedelta(minutes=15):
        raise SystemExit(f'publish_at {value} is in the past or too soon; fix the date')
    return t.astimezone(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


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
    if info.get('check_ids'):  # read-only: which of these videos still exist on the channel?
        if a.dry_run:
            print('dry run: would check', info['check_ids']); return
        yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'),
                     os.environ.get(ch['token_secret']))
        got = yt.verify_channel(ch.get('expected_channel_id', ''), ch['handle'])
        print(f"verified channel: {got['title']} {got['handle']}")
        for vid, st in yt.video_status(info['check_ids']).items():
            print(f'CHECK {vid}: {st}')
        return
    if info.get('comments'):  # comments only: post our question on videos that are public now (never twice)
        ids = list(info['comments'])
        if a.dry_run:
            for v in ids:
                print(f'dry run: would comment on {v}: {info["comments"][v]}')
            return
        yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'),
                     os.environ.get(ch['token_secret']))
        got = yt.verify_channel(ch.get('expected_channel_id', ''), ch['handle'])
        print(f"verified channel: {got['title']} {got['handle']}")
        priv = yt.privacy(ids)
        for v in ids:
            st = priv.get(v, 'not found')
            if st != 'public':
                print(f'COMMENT {v}: skipped ({st}, will post once public)'); continue
            if yt.has_my_comment(v, got['id']):
                print(f'COMMENT {v}: already there'); continue
            try:
                cid = yt.post_comment(v, info['comments'][v])
                print(f'COMMENT {v}: POSTED {cid} -> pin it: https://www.youtube.com/watch?v={v}&lc={cid}')
            except YouTubeError as e:
                print(f'COMMENT {v}: FAILED {e}')
        return
    if not os.path.exists(video):
        raise SystemExit(f'missing {video}')
    print(f"channel: {ch['handle']}\ntitle: {info['title']}\nsize: {os.path.getsize(video) / 1e6:.1f} MB")
    when = publish_time(info.get('publish_at'))
    if when:
        pk = dt.datetime.fromisoformat(when.replace('Z', '+00:00')).astimezone(PKT)
        print(f"scheduled: {pk:%a %d %b %Y, %I:%M %p} PKT ({when})")
    if a.dry_run:
        print('dry run: nothing uploaded'); return
    yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'),
                 os.environ.get(ch['token_secret']))
    got = yt.verify_channel(ch.get('expected_channel_id', ''), ch['handle'])
    print(f"verified channel: {got['title']} {got['handle']}")
    tags = info.get('tags', []) + ([] if info.get('skip_base_tags') else ch.get('base_tags', []))
    vid = yt.upload(video, info['title'], info['description'], tags,
                    category_id=ch.get('category_id', '28'), privacy='private',
                    ai_disclosure=bool(info.get('ai_disclosure', False)), publish_at=when)
    if os.path.exists(thumb):
        yt.set_thumbnail(vid, thumb)
    state = f'scheduled for {when}' if when else 'private'
    print(f'DONE ({state}): https://studio.youtube.com/video/{vid}/edit')


if __name__ == '__main__':
    try:
        main()
    except YouTubeError as e:
        raise SystemExit(f'YouTube error: {e}')
