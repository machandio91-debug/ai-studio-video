"""Daily title check for every YouTube channel (runs inside the Channel Stats workflow, after the stats).

Reads research/stats/<channel>.md (written a moment before by channel_stats.py) and checks every title of the
last 30 days + every scheduled/private video against studio_agent/content_rules.py:
  - safe fixes (only emoji / #hashtags to remove) -> research/stats/title_fixes_auto.json, applied by retitle.py
  - everything else (flat ScaleScope title, clickbait, too long...) -> listed in research/stats/title_audit.md
    for the next chat to fix by hand (a title is written for a viewer, never auto-rewritten).

  python studio_agent/title_audit.py
"""
import datetime as dt, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content_rules
from retitle import stripped

STATS = os.path.join(content_rules.ROOT, 'research', 'stats')
ROW = re.compile(r'\|\s*(\d{4}-\d{2}-\d{2})[^|]*\|\s*\[(.+?)\]\(https://youtu\.be/([\w-]+)\)\s*\|[^|]*\|\s*([^|]+?)\s*\|')
DAYS = 30


def rows(channel):
    p = os.path.join(STATS, f'{channel}.md')
    if not os.path.exists(p):
        return []
    return [m.groups() for m in map(ROW.match, open(p, encoding='utf-8')) if m]


def audit(today=None):
    today = today or dt.date.today()
    fixes, report = [], []
    for key, ch in content_rules.channels().items():
        if '_' in key or not ch.get('expected_channel_id'):      # explainerwithmr_shorts = same channel
            continue
        for day, title, vid, privacy in rows(key):
            upcoming = privacy.startswith('scheduled')
            if privacy.startswith('private'):                     # kept private on purpose: never goes out
                continue
            if not upcoming and (today - dt.date.fromisoformat(day)).days > DAYS:
                continue
            probs = content_rules.title_problems(title)
            if upcoming and key == 'scalescope':
                probs += [p for p in content_rules.shape_problems(title, key, []) if 'ScaleScope' in p]
            if not probs:
                continue
            new = stripped(title)
            left = content_rules.title_problems(new) + (
                [p for p in content_rules.shape_problems(new, key, []) if 'ScaleScope' in p] if upcoming and key == 'scalescope' else [])
            if new != title:
                fixes.append({'channel': key, 'id': vid, 'title': 'strip'})
            if left:
                report.append(f'| {key} | {privacy} | [{new.replace("|", "/")}](https://youtu.be/{vid}) | {"; ".join(left)} |')
    return fixes, report


def main():
    fixes, report = audit()
    json.dump(fixes, open(os.path.join(STATS, 'title_fixes_auto.json'), 'w'), indent=1)
    md = [f'# Title check ({dt.date.today()})', '',
          f'Auto-fixed today (emoji / #hashtags removed): {len(fixes)} video(s).', '']
    if report:
        md += ['**Needs a new title written by hand** (next chat: write one for the viewer, add it to '
               '`research/title_fixes.json`, run the "YouTube - stop or re-time" workflow with `fixes_file`):', '',
               '| Channel | Status | Title | Problem |', '|---|---|---|---|'] + report
    else:
        md += ['Every title follows the rules.']
    open(os.path.join(STATS, 'title_audit.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')
    print('\n'.join(md))


if __name__ == '__main__':
    main()
