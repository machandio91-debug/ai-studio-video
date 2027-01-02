#!/usr/bin/env python3
"""Last check before any upload: python .claude/skills/video-automation/scripts/preflight.py ready/<folder>

Works for YouTube folders (info.json has "channel") and Facebook folders (info.json has "facebook_page").
Exit 0 = OK to upload, 1 = fix the listed problems first. Uploads nothing; it only writes the subtitles file
(subtitles_en.srt, see studio_agent/seo.py) into a YouTube folder.
"""
import glob, json, os, subprocess, sys
from datetime import datetime, timedelta, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'studio_agent'))
AI_LINE = "the creator's own voice, AI-cloned"
CLONE_CHANNELS = {'explainerwithmr', 'explainerwithmr_shorts'}
AI_LABEL_CHANNELS = {'neonpulse2d'}   # owner, 2 Jan 2027: "altered or synthetic" = Yes on every video


def duration(path):
    try:
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                             capture_output=True, text=True, timeout=60).stdout.strip()
        return float(out)
    except Exception:
        return None


def earlier_cta(folder, info, last=10):
    """The cta lines of the last videos of the same channel / Page."""
    key = 'facebook_page' if 'facebook_page' in info else 'channel'
    rows = []
    for p in glob.glob(os.path.join(ROOT, 'ready', '*', 'info.json')):
        if os.path.abspath(os.path.dirname(p)) == os.path.abspath(folder):
            continue
        try:
            d = json.load(open(p))
        except ValueError:
            continue
        if d.get('cta') and str(d.get(key)) == str(info.get(key)):
            rows.append((str(d.get('publish_at', '')), d['cta']))
    return [c for _, c in sorted(rows)[-last:]]


def title_rules(info, dur):
    """Title, tags, same topic within 14 days, max 2 a day (content_rules.py). YouTube only."""
    import content_rules
    try:
        t = datetime.fromisoformat(info['publish_at'].replace('Z', '+00:00'))
    except (KeyError, AttributeError, ValueError):
        t = datetime.now(timezone.utc)
    day = (t.astimezone(timezone.utc) + timedelta(hours=5)).date().isoformat()      # the stats table uses PKT days for scheduled videos
    rows = content_rules.stats_rows(info['channel'])
    if info.get('replacement_ok'):      # the owner said yes to a new copy of this very video
        rows = [r for r in rows if r[1].strip().lower() != info.get('title', '').strip().lower()]
    short = info.get('format', 'short' if (dur or 0) < 60 else 'long') == 'short'
    return ['title: ' + p for p in content_rules.check(info.get('title', ''), info['channel'], info.get('tags', []), short, day, rows)
            + content_rules.other_channel_problems(info.get('title', ''), info['channel'], day)]


def check(folder):
    problems = []
    info_path, video = os.path.join(folder, 'info.json'), os.path.join(folder, 'video.mp4')
    if not os.path.exists(info_path):
        return ['no info.json']
    info = json.load(open(info_path))
    if not os.path.exists(video):
        problems.append('no video.mp4')
    dur = duration(video) if os.path.exists(video) else None
    desc = info.get('description', '')

    import cta
    problems += cta.problems(info.get('cta'), earlier_cta(folder, info))

    import strategy
    problems += strategy.problems(info.get('strategy'))

    import ship_gate
    problems += ship_gate.problems(info, dur)

    import hook_score
    problems += hook_score.problems(folder, info, dur)

    import story_score
    problems += story_score.problems(folder, info, dur)

    when = info.get('publish_at')
    if when:
        try:
            t = datetime.fromisoformat(when.replace('Z', '+00:00'))
            if t <= datetime.now(timezone.utc):
                problems.append(f'publish_at {when} is in the past')
        except ValueError:
            problems.append(f'publish_at {when} is not an ISO time')

    if 'facebook_page' in info:
        import facebook
        problems += [f'description: {p}' for p in facebook.description_problems(desc)]
        if not info.get('ai_disclosure') or AI_LINE not in desc:
            problems.append('FB Reels use the cloned voice: need "ai_disclosure": true and the line "Narration: ' + AI_LINE + '."')
        limits = {'1': (15, 33), '2': (18, 35), '3': (40, 83)}.get(str(info['facebook_page']))
        if dur and limits and not limits[0] <= dur <= limits[1]:
            problems.append(f'length {dur:.0f}s is outside the playbook range {limits} for Page {info["facebook_page"]}')
    elif 'channel' in info:
        ch = info['channel']
        problems += title_rules(info, dur)
        import fact_check, same_check
        problems += fact_check.problems(info)
        problems += same_check.problems(folder, info)
        if 'source' not in desc.lower():
            problems.append('description: list the sources ("Sources: ...")')
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'studio_agent', 'upload_ready.py'), folder, '--dry-run'],
                           capture_output=True, text=True, cwd=ROOT, env={**os.environ, 'IN_PREFLIGHT': '1'})
        if r.returncode != 0:
            problems.append('upload_ready.py --dry-run failed:\n' + (r.stdout + r.stderr).strip()[-800:])
        import seo
        cfg = json.load(open(os.path.join(ROOT, 'studio_agent', 'channels.json'), encoding='utf-8'))['channels']
        problems += seo.problems(info, cfg.get(ch, {}), folder, dur)
        if dur:
            import variety
            problems += variety.length_problems(dur, variety.recent_lengths(ch)) if dur < 180 else []
        if ch in CLONE_CHANNELS and (not info.get('ai_disclosure') or AI_LINE not in desc):
            problems.append('cloned voice: need "ai_disclosure": true and the line "Narration: ' + AI_LINE + '."')
        if ch in AI_LABEL_CHANNELS and not info.get('ai_disclosure'):
            problems.append('this channel always says Yes to "altered or synthetic": need "ai_disclosure": true')
        if dur and info.get('format', 'short' if dur < 60 else 'long') == 'short' and dur > 45:
            problems.append(f'Short is {dur:.0f}s (keep it under 45 s)')
        if desc.count('#') > 3:
            problems.append('more than 3 hashtags')
    else:
        problems.append('info.json needs "channel" (YouTube) or "facebook_page" (Facebook)')
    return problems


def main(argv):
    if len(argv) != 2:
        print(__doc__)
        return 2
    problems = check(argv[1].rstrip('/'))
    if problems:
        print('NOT READY:')
        for p in problems:
            print(' -', p)
        return 1
    print('READY: ' + argv[1])
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
