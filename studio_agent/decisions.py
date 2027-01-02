"""
What did YouTube decide about our videos? (owner, 2 Jan 2027)
Every evening (Channel Stats job) this asks YouTube for every upload of our channels and writes down what YouTube did by itself:
rejected (copyright, duplicate, terms of use ...), blocked in countries, age-restricted, set to "made for kids",
a schedule that did not run, a video that is gone. Reading only, nothing is changed.

Result: <DECISIONS_DIR>/status.md + last.json in the PRIVATE repo. This job's log is public, so it prints no details.
Not visible with any tool: strikes, warnings and monetization decisions (YouTube gives them only in Studio and by e-mail), and the
"altered or synthetic" label: YouTube confirms it when we set it, but reading a video later shows no value (see ai_disclose.py).

  DECISIONS_DIR=... python studio_agent/decisions.py [--channel scalescope]
"""
import argparse, json, os, sys
from datetime import datetime, timedelta, timezone
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

OUT = os.environ.get('DECISIONS_DIR', '')
SKIP = {'desertcropsworld'}      # left alone (owner)


def video_problems(v, now):
    """Plain sentences about one video (empty = nothing to see)."""
    st, cd, out = v.get('status', {}), v.get('contentDetails', {}), []
    up = st.get('uploadStatus')
    if up == 'rejected':
        out.append(f"YouTube REJECTED it: {st.get('rejectionReason', 'no reason given')}")
    elif up in ('failed', 'deleted'):
        out.append(f"upload {up}: {st.get('failureReason', 'no reason given')}")
    rr = cd.get('regionRestriction') or {}
    if rr.get('blocked'):
        out.append(f"blocked in {len(rr['blocked'])} countries (often a music or copyright claim)")
    if 'allowed' in rr:
        out.append(f"viewable in only {len(rr['allowed'])} countries")
    if (cd.get('contentRating') or {}).get('ytRating') == 'ytAgeRestricted':
        out.append('age-restricted (18+)')
    if st.get('madeForKids') and not st.get('selfDeclaredMadeForKids'):
        out.append('YouTube set it to "made for kids" (fewer features, fewer ads)')
    if st.get('containsSyntheticMedia') is False and (st.get('privacyStatus') == 'public' or st.get('publishAt')):
        out.append('"altered or synthetic" label is off')
    if st.get('publishAt') and st.get('privacyStatus') == 'private':
        if datetime.fromisoformat(st['publishAt'].replace('Z', '+00:00')) < now - timedelta(hours=2):
            out.append(f"should have gone public at {st['publishAt']}, still private")
    return out


def compare(old, new):
    """Changes since the last check that nobody may have noticed: a video that is gone, or public before and not now."""
    out = []
    for vid, o in old.items():
        n = new.get(vid)
        if not n:
            out.append(f"{o['title']} ({vid}): no longer in our uploads (removed by YouTube, or deleted by us?)")
        elif o['privacy'] == 'public' and n['privacy'] != 'public':
            out.append(f"{o['title']} ({vid}): was public, now {n['privacy']} (did we do this?)")
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument('--channel')
    a = ap.parse_args(argv)
    if not OUT:
        print('DECISIONS_DIR is not set (a folder of the private repo): nothing read'); return 0
    from channel_care import uploads
    from channel_stats import channels_to_check
    from youtube import YouTube
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, 'last.json')
    last = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
    now, failed = datetime.now(timezone.utc), 0
    md = [f'# What YouTube decided, checked {now:%Y-%m-%d %H:%M} UTC', '',
          'Not visible here: strikes, warnings, monetization decisions, and whether the AI label is still on. Look in YouTube Studio and the e-mail.', '']
    for name, c in channels_to_check(a.channel):
        tok = os.environ.get(c['token_secret'])
        if not tok or name in SKIP:
            continue
        try:
            yt = YouTube(os.environ.get('YT_CLIENT_ID'), os.environ.get('YT_CLIENT_SECRET'), tok)
            yt.verify_channel(c.get('expected_channel_id', ''), c.get('handle', ''))
            vids = uploads(yt)
            new = {v['id']: {'title': v['snippet']['title'], 'privacy': v['status'].get('privacyStatus')} for v in vids}
            rows = [f"{v['snippet']['title']} ({v['id']}): {p}" for v in vids for p in video_problems(v, now)]
            rows += compare(last.get(name, {}), new)
            last[name] = new
            md += [f"## {c.get('handle', name)}: {len(rows) or 'no'} problem{'' if len(rows) == 1 else 's'}, {len(vids)} videos checked", ''] \
                + [f'- {r}' for r in rows] + ([''] if rows else [])
            print(f'ok {name}: checked')
        except Exception as e:      # a closed channel or a dead token also ends here
            failed += 1
            md += [f"## {c.get('handle', name)}: COULD NOT READ THE CHANNEL", '', f'- {str(e)[:300]}', '']
            print(f'FAILED {name}: see the private report')
    open(os.path.join(OUT, 'status.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')
    json.dump(last, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
