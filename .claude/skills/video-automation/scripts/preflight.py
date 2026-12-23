#!/usr/bin/env python3
"""Last check before any upload: python .claude/skills/video-automation/scripts/preflight.py ready/<folder>

Works for YouTube folders (info.json has "channel") and Facebook folders (info.json has "facebook_page").
Exit 0 = OK to upload, 1 = fix the listed problems first. Changes nothing and uploads nothing.
"""
import json, os, subprocess, sys
from datetime import datetime, timezone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'studio_agent'))
AI_LINE = "the creator's own voice, AI-cloned"
CLONE_CHANNELS = {'explainerwithmr', 'explainerwithmr_shorts'}


def duration(path):
    try:
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                             capture_output=True, text=True, timeout=60).stdout.strip()
        return float(out)
    except Exception:
        return None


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
        limits = {'1': (15, 30), '2': (18, 32), '3': (40, 80)}.get(str(info['facebook_page']))
        if dur and limits and not limits[0] <= dur <= limits[1]:
            problems.append(f'length {dur:.0f}s is outside the playbook range {limits} for Page {info["facebook_page"]}')
    elif 'channel' in info:
        ch = info['channel']
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'studio_agent', 'upload_ready.py'), folder, '--dry-run'],
                           capture_output=True, text=True, cwd=ROOT)
        if r.returncode != 0:
            problems.append('upload_ready.py --dry-run failed:\n' + (r.stdout + r.stderr).strip()[-800:])
        if ch in CLONE_CHANNELS and (not info.get('ai_disclosure') or AI_LINE not in desc):
            problems.append('cloned voice: need "ai_disclosure": true and the line "Narration: ' + AI_LINE + '."')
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
