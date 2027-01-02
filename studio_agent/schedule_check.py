"""Read-only daily check: is a video scheduled for today and tomorrow on every active outlet, and did any GitHub job fail?
Usage: python studio_agent/schedule_check.py      (changes nothing; exit 1 = something needs a look)"""
import datetime as dt
import json
import os
import re
import subprocess
import sys

REPO = 'machandio91-debug/ai-studio-video'
PKT = dt.timezone(dt.timedelta(hours=5))
# outlet -> (branch holding its ready/ folders, days ahead that must be filled: 0 = today, 1 = tomorrow)
OUTLETS = {
    'explainerwithmr': ('ccr-1277ad38-ire1at', (0, 1)),
    'scalescope': ('ccr-90c32d95-npd69c', (0, 1)),
    'neonpulse2d': ('ccr-53685db4-hllimb', (0,)),
    'FB1': ('fb-reels-videos', (0,)),
    'FB2': ('fb-reels-videos', (0,)),
    'FB4': ('fb-reels-videos', (0,)),
    # FB3 Desert Crops World: stopped by the owner, 27 Dec 2026
}


def run(*cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f"{' '.join(cmd[:3])}: {r.stderr.strip()[:200]}")
    return r.stdout


def scheduled(branch):
    ref = f'refs/remotes/origin/{branch}'
    run('git', 'fetch', '-q', 'origin', f'+refs/heads/{branch}:{ref}')
    days = {}
    for f in run('git', 'ls-tree', '-r', '--name-only', ref, 'ready/').splitlines():
        if not f.endswith('/info.json'):
            continue
        try:
            d = json.loads(run('git', 'show', f'{ref}:{f}'))
            when = dt.datetime.fromisoformat(str(d['publish_at']).replace('Z', '+00:00')).astimezone(PKT).date()
        except (KeyError, ValueError):
            continue
        name = d.get('channel') or f"FB{d.get('facebook_page')}"
        days.setdefault((name, when), []).append(f.split('/')[1])
    return days


def youtube_decisions():
    """What YouTube did to our videos by itself (decisions.py writes it every evening into the private repo). Lines for the owner's report only."""
    path = 'decisions/status.md'
    try:
        text = run('gh', 'api', '-H', 'Accept: application/vnd.github.raw', f'repos/{REPO.split("/")[0]}/studio-private-reports/contents/{path}')
    except RuntimeError:
        here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'studio-private-reports')
        try:
            run('git', '-C', here, 'pull', '-q')
            text = open(os.path.join(here, path), encoding='utf-8').read()
        except (RuntimeError, OSError):
            return ['UNKNOWN  YouTube decisions: open the private repo studio-private-reports (add_repo) and read decisions/status.md'], 1
    day = re.search(r'checked (\d{4}-\d\d-\d\d)', text)
    old = not day or (dt.datetime.now(dt.timezone.utc).date() - dt.date.fromisoformat(day.group(1))).days > 2
    found = [x for x in text.splitlines() if x.startswith('- ')]
    out = ['YOUTUBE  ' + x[2:] for x in found] or ['OK       YouTube did nothing to our videos by itself (strikes: only Studio and e-mail show them)']
    if old:
        out.append('UNKNOWN  YouTube decisions: the report is more than 2 days old, the evening job did not write it')
    return out, len(found) + old


def main():
    today, bad, cache = dt.datetime.now(PKT).date(), 0, {}
    for name, (branch, ahead) in OUTLETS.items():
        try:
            if branch not in cache:
                cache[branch] = scheduled(branch)
        except RuntimeError as e:
            print(f'UNKNOWN  {name}: {e}')
            bad += 1
            continue
        for n in ahead:
            day = today + dt.timedelta(days=n)
            v = cache[branch].get((name, day))
            bad += not v
            print(f"{'OK      ' if v else 'MISSING '} {name} {day}: {', '.join(v) if v else 'no video in ready/'}")
    since = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=1)).strftime('%Y-%m-%dT%H:%M:%SZ')
    try:
        rows = run('gh', 'api', f'repos/{REPO}/actions/runs?per_page=100&status=failure&created=%3E%3D{since}',
                   '--jq', '.workflow_runs[]|[.name,.head_branch,.html_url]|@tsv').splitlines()
        bad += len(rows)
        print('\n'.join('FAILED   ' + r for r in rows) or 'OK       no failed GitHub job in the last 24 h')
    except RuntimeError as e:
        print(f'UNKNOWN  GitHub jobs: {e}')
        bad += 1
    lines, n = youtube_decisions()
    print('\n'.join(lines))
    bad += n
    print('Note: ready/ shows what was planned; the upload log is the proof that it is on the channel.')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
