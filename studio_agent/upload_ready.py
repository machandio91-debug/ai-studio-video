"""
Upload a video that was made by hand (not by the daily agent) to the right channel, PRIVATE.

Folder layout (ready/<name>/):
  video.mp4        the finished video
  thumbnail.jpg    optional custom thumbnail
  info.json        {"channel": "explainerwithmr", "title": "...", "description": "...",
                    "tags": [...], "ai_disclosure": false,
                    "publish_at": "2026-12-03T15:00:00Z"}   # optional: YouTube publishes it then (stays private until)
  "variety": {"structure", "ending", "look", "music"}: needed for our three YouTube channels, see variety.py (no look-alike videos).
  "search", "playlist", "timeline": subtitles, playlist and search words, see seo.py. Added right after the upload.
  Every new video must pass preflight.py here too (title, sources, hook, story, gate, music, search words); it stops the upload.
  "replacement_ok": "<the owner's words + date>": only when the owner said yes to a new copy of a video that is already uploaded.
  Optional "video_id": the video is already on YouTube, so nothing is uploaded; only thumbnail.jpg is set on it,
  and its subtitles / playlist when info.json has "timeline" / "playlist" (use it when one of them failed).
  {"channel": "...", "watermark": "<png path in the repo>"}: only sets the channel's video watermark, no video.
  {"channel": "...", "comments": {"<video id>": "<question>"}}: posts our question once on each PUBLIC video (never twice).
  YouTube's API cannot pin: the owner pins it in the app.

Run by .github/workflows/upload-ready.yml, or locally:
  python studio_agent/upload_ready.py ready/<name> [--dry-run]
"""
import argparse, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import seo
from youtube import YouTube, YouTubeError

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
        priv, failed = yt.privacy(ids), 0
        for v in ids:
            st = priv.get(v, 'not found')
            if st != 'public':
                print(f'COMMENT {v}: skipped ({st}, will post once public)'); continue
            try:
                if yt.has_my_comment(v, got['id']):
                    print(f'COMMENT {v}: already there'); continue
                cid = yt.post_comment(v, info['comments'][v])
                print(f'COMMENT {v}: POSTED {cid} -> pin it: https://www.youtube.com/watch?v={v}&lc={cid}')
            except YouTubeError as e:
                print(f'COMMENT {v}: FAILED {e}'); failed += 1
        if failed:
            raise SystemExit(f'{failed} comment(s) failed')
        return
    mark = info.get('watermark')
    need = mark or (thumb if info.get('video_id') else video)
    if not os.path.exists(need):
        raise SystemExit(f'missing {need}')
    print(f"channel: {ch['handle']}\ntitle: {info.get('title', '(channel watermark)')}\nsize: {os.path.getsize(need) / 1e6:.2f} MB")
    if not mark:
        import variety
        look = variety.problems(a.folder, info)
        if look:
            raise SystemExit('NOT UPLOADED, looks too much like earlier videos:\n - ' + '\n - '.join(look))
    if not mark and not info.get('video_id') and not os.environ.get('IN_PREFLIGHT'):
        # Every rule is checked again here, so no chat can skip it (owner, 2 Jan 2027).
        sys.path.insert(0, os.path.join(HERE, '..', '.claude', 'skills', 'video-automation', 'scripts'))
        import preflight
        bad = preflight.check(a.folder.rstrip('/'))
        if os.environ.get('GITHUB_ACTIONS'):      # the job has open internet: does every source page really exist?
            import fact_check
            bad += fact_check.dead_links(info)
        if bad:
            raise SystemExit('NOT UPLOADED, fix this first:\n - ' + '\n - '.join(bad))
        print('preflight: READY')
    if a.dry_run:
        if not mark:
            for p in seo.problems(info, ch, a.folder):
                print('SEO to fix:', p)
        print('dry run: nothing uploaded'); return
    yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'),
                 os.environ.get(ch['token_secret']))
    got = yt.verify_channel(ch.get('expected_channel_id', ''), ch['handle'])
    print(f"verified channel: {got['title']} {got['handle']}")
    if mark:
        yt.set_watermark(got['id'], mark)
        print(f"WATERMARK SET on {got['title']}"); return
    if info.get('video_id'):   # already on YouTube: never upload twice, only (re)set the thumbnail
        yt.set_thumbnail(info['video_id'], thumb)
        if info.get('timeline') or info.get('playlist'):
            seo.after_upload(yt, info['video_id'], info, ch, a.folder)
        print(f"already uploaded, no new upload: https://studio.youtube.com/video/{info['video_id']}/edit"); return
    tags = info.get('tags', []) + ([] if info.get('skip_base_tags') else ch.get('base_tags', []))
    vid = yt.upload(video, info['title'], info['description'], tags,
                    category_id=ch.get('category_id', '28'), privacy='private',
                    ai_disclosure=bool(info.get('ai_disclosure', True)),
                    publish_at=info.get('publish_at') or None)
    if os.path.exists(thumb):
        yt.set_thumbnail(vid, thumb)
    seo.after_upload(yt, vid, info, ch, a.folder)
    if info.get('ai_disclosure', True):   # check YouTube really saved "altered or synthetic content"
        import json as _j
        from youtube import API, _req
        code, _, raw = _req('GET', f'{API}/videos?part=status&id={vid}', headers=yt._auth())
        st = (_j.loads(raw).get('items') or [{}])[0].get('status', {}) if code == 200 else {}
        if st.get('containsSyntheticMedia') is True:
            print('AI disclosure (altered or synthetic content): ON')
        else:
            from ai_disclose import set_ai_on   # upload sometimes drops the flag: set it again with videos.update
            if set_ai_on(yt, vid):
                print('AI disclosure (altered or synthetic content): ON (set after upload)')
            else:
                print('::warning::AI disclosure is NOT on for this video. Turn on "Altered or synthetic content" '
                      f'in YouTube Studio: https://studio.youtube.com/video/{vid}/edit')
    when = f" (scheduled to publish {info['publish_at']})" if info.get('publish_at') else ''
    print(f'DONE (private){when}: https://studio.youtube.com/video/{vid}/edit')


if __name__ == '__main__':
    try:
        main()
    except YouTubeError as e:
        raise SystemExit(f'YouTube error: {e}')
