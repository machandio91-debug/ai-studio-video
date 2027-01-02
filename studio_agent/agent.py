#!/usr/bin/env python3
"""
Studio Agent: runs two (or more) YouTube channels on free tools.

Every run it:
  1. decides which channel is due today (upload days, weekly cap, gap between uploads)
  2. picks a fresh topic (your queue file first, otherwise asks the free LLM for ideas
     and rejects anything too close to a topic either channel already used)
  3. writes an original script (Night Studio script_writer: free Gemini / Groq / OmniRoute)
  4. runs quality and safety checks (title, clickbait words, links, disclaimers)
  5. renders the video (Kokoro voice + anim2d animation + music + captions)
  6. makes a thumbnail, title, description with chapters, tags
  7. uploads to the RIGHT channel (verifies the token's channel first), private by default
  8. remembers everything in state/<channel>.json and writes a report

  python studio_agent/agent.py status
  python studio_agent/agent.py run                      # automatic: every channel that is due (Shorts first)
  python studio_agent/agent.py run --channel scalescope --topic "Why rent keeps rising" --dry-run
"""
import argparse, datetime as dt, difflib, json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
NS = os.path.join(ROOT, 'night_studio')
sys.path.insert(0, NS); sys.path.insert(0, HERE)
import script_writer as sw          # noqa: E402
import content_rules              # noqa: E402

CONFIG = os.path.join(HERE, 'channels.json')
STATE = os.path.join(HERE, 'state')
QUEUE = os.path.join(HERE, 'queue')

BANNED_TITLE = ['you won\'t believe', 'shocking', 'gone wrong', '100%', 'guaranteed', 'free money',
                'get rich', 'secret trick', 'must watch', 'not clickbait', '!!!']
DISCLAIMER = 'This is general education, not financial advice.'


def log(*a):
    print(time.strftime('[%H:%M:%S]'), *a, flush=True)


def load_config(path=CONFIG):
    return json.load(open(path, encoding='utf-8'))


def now_local(cfg):
    return dt.datetime.utcnow() + dt.timedelta(hours=cfg.get('timezone_offset_hours', 5))


# ---------------------------------------------------------------- memory
def state_path(key):
    return os.path.join(STATE, f'{key}.json')


def load_state(key):
    p = state_path(key)
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {'videos': []}


def save_state(key, st):
    os.makedirs(STATE, exist_ok=True)
    json.dump(st, open(state_path(key), 'w', encoding='utf-8'), indent=2, ensure_ascii=False)


def is_short(ch):
    return ch.get('format') == 'short'


def all_used_topics(cfg, fmt=None):
    """Topics used by every channel. Long videos and Shorts are checked together (owner's rule,
    18 Dec 2026: a Short and a long video on the same topic looks repetitive / mass-produced).
    fmt is kept for old callers and ignored."""
    out = []
    for k, c in cfg['channels'].items():
        for v in load_state(k)['videos']:
            out += [v.get('topic', ''), v.get('title', '')]
    return [t for t in out if t]


# ---------------------------------------------------------------- schedule
def due_reason(key, ch, today):
    """Return None if the channel should upload today, otherwise why not."""
    if not ch.get('enabled', True):
        return 'disabled'
    if today.weekday() not in ch.get('upload_days', []):
        return 'not an upload day'
    vids = [v for v in load_state(key)['videos'] if v.get('status') == 'uploaded']
    dates = sorted(dt.date.fromisoformat(v['date']) for v in vids)
    if dates and (today - dates[-1]).days < ch.get('min_days_between', 2):
        return f'last upload {dates[-1]} is too recent'
    week = [d for d in dates if (today - d).days < 7]
    if len(week) >= ch.get('max_per_week', 2):
        return f'weekly cap reached ({len(week)})'
    return None


def publish_at(ch, cfg, now_utc=None):
    """UTC time (RFC 3339) when YouTube should switch the private video to public, from the
    channel's 'publish_time' (local "HH:MM"), or None. A time already passed (or under
    15 minutes away) moves to the next day."""
    hhmm = (ch.get('publish_time') or '').strip()
    if not hhmm:
        return None
    off = dt.timedelta(hours=cfg.get('timezone_offset_hours', 5))
    now_utc = now_utc or dt.datetime.utcnow()
    local = now_utc + off
    h, m = (int(x) for x in hhmm.split(':'))
    when = local.replace(hour=h, minute=m, second=0, microsecond=0)
    if when - local < dt.timedelta(minutes=15):
        when += dt.timedelta(days=1)
    return (when - off).strftime('%Y-%m-%dT%H:%M:%SZ')


# ---------------------------------------------------------------- topics
def too_similar(topic, used, limit=0.62):
    t = topic.lower()
    for u in used:
        if difflib.SequenceMatcher(None, t, u.lower()).ratio() >= limit:
            return u
    return None


def pop_queue(key, used):
    p = os.path.join(QUEUE, f'{key}.txt')
    if not os.path.exists(p):
        return None
    lines = open(p, encoding='utf-8').read().splitlines()
    for i, ln in enumerate(lines):
        t = ln.strip()
        if not t or t.startswith('#'):
            continue
        if too_similar(t, used):
            log(f'  queue topic skipped (already done): {t}')
            continue
        lines[i] = '# done ' + dt.date.today().isoformat() + ': ' + t
        open(p, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
        return t
    return None


def idea_topics(ch, used, backend, model):
    recent = '\n'.join(f'- {u}' for u in used[-60:]) or '- (none yet)'
    prompt = (f"Suggest 12 ORIGINAL YouTube video topics for a channel about: {ch['niche']}.\n"
              f"Audience: {ch['audience']}.\n"
              "Each topic must be one clear question or surprising angle, evergreen, based on well-known checkable facts, "
              "not a copy of any famous video, not clickbait, not medical or legal advice.\n"
              "Each topic must pass at least 3 of these: the viewer (YOU) is in the story; something extreme (biggest, deadliest, "
              "fastest, a world without X); one picture explains it; real science or data with sources; proven wide interest.\n"
              f"Do NOT repeat or closely resemble these already-used topics:\n{recent}\n"
              'Return JSON: {"ideas": [{"topic": "...", "why_it_works": "..."}]}')
    raw = sw.llm(prompt, model, backend)
    ideas = [i.get('topic', '').strip() for i in json.loads(raw).get('ideas', [])]
    return [i for i in ideas if i]


def choose_topic(key, ch, cfg, backend, model, forced=None):
    used = all_used_topics(cfg, ch.get('format', 'long'))
    if forced:
        hit = too_similar(forced, used)
        if hit:
            raise SystemExit(f'topic too close to an earlier video: "{hit}". Pick another topic.')
        return forced, 'given'
    q = pop_queue(ch.get('queue', key), used)
    if q:
        return q, 'queue'
    for attempt in range(3):
        for t in idea_topics(ch, used, backend, model):
            if not too_similar(t, used):
                return t, 'llm ideas'
        log('  all ideas too similar to old ones, asking again')
    raise RuntimeError('could not find a fresh topic')


# ---------------------------------------------------------------- script + checks
def write_script(topic, ch, backend, model):
    guide = (f"{topic}\n\nChannel style: {ch['style_rules']}\nAudience: {ch['audience']}.\n"
             "Title rules: honest, under 70 characters, must match what the video really shows, no ALL CAPS words.")
    if ch.get('finance_disclaimer'):
        guide += f'\nInclude the sentence "{DISCLAIMER}" once near the end.'
    style = 'cinematic documentary footage, natural light' if ch.get('engine') == 'muse' else 'flat 2D vector animation'
    p = sw.write_project(guide, ch['minutes'], model, style, render_engine(ch),
                         ch['voice'], ch.get('aspect', '16:9'), backend=backend)
    p['topic'] = topic
    return p


def clean_title(t):
    t = content_rules.EMOJI.sub('', re.sub(r'#\w+', '', t))      # no emoji or hashtags in titles
    t = re.sub(r'\s+', ' ', t).strip().strip('"')
    t = ' '.join(w.capitalize() if (w.isupper() and len(w) > 3) else w for w in t.split())
    return t[:95]


def quality_check(p, ch, key=None):
    """Fix what can be fixed, return (ok, notes)."""
    notes = []
    options = [clean_title(x) for x in (p.get('youtube_title_options') or []) + [p.get('title', '')] if x]
    good = [t for t in options if len(t) <= 70 and not any(b in t.lower() for b in BANNED_TITLE)
            and not (content_rules.check(t, key, (), is_short(ch)) if key else content_rules.title_problems(t))]
    if not good:
        return False, ['no honest title under 70 characters']
    p['title'] = good[0]
    # '#Shorts' goes in the description only (build_description), never in the title
    desc = re.sub(r'https?://\S+', '', p.get('description', '')).strip()
    if desc != p.get('description', ''):
        notes.append('removed links from description')
    p['description'] = desc
    if ch.get('finance_disclaimer'):
        if not any(DISCLAIMER.lower()[:30] in s['narration'].lower() for s in p['scenes']):
            p['scenes'][-1]['narration'] = p['scenes'][-1]['narration'].rstrip() + ' ' + DISCLAIMER
            notes.append('added finance disclaimer to narration')
    words = sum(len(s['narration'].split()) for s in p['scenes'])
    if words < ch['minutes'] * 140 * 0.6:
        return False, [f'script too short ({words} words)']
    notes.append(f'{words} words, {len(p["scenes"])} scenes')
    return True, notes


def build_description(p, ch, timeline):
    lines = [p['description'], '']
    if timeline and not is_short(ch):
        lines.append('Chapters:')
        for sc in timeline:
            s = int(sc['start']); lines.append(f"{s // 60}:{s % 60:02d} {sc.get('title') or 'Part'}")
        lines.append('')
    lines.append('Animation, script and music are original. Narration uses an AI voice.')
    if ch.get('finance_disclaimer'):
        lines.append(DISCLAIMER)
    tags = [h if h.startswith('#') else '#' + h for h in p.get('hashtags', [])][:3]
    if is_short(ch):
        tags = ['#Shorts'] + [t for t in tags if t.lower() != '#shorts'][:2]
    if tags:
        lines += ['', ' '.join(t.replace(' ', '') for t in tags)]
    return '\n'.join(lines)


def build_tags(p, ch):
    tags = list(ch.get('base_tags', []))
    tags += [h.lstrip('#') for h in p.get('hashtags', [])]
    tags += [w for w in re.findall(r'[A-Za-z]{5,}', p['title'].lower())][:6]
    out, total = [], 0
    for t in tags:
        t = t.strip()
        if t and t.lower() not in [x.lower() for x in out] and total + len(t) < 450:
            out.append(t); total += len(t) + 1
    return out


# ---------------------------------------------------------------- render
def render_engine(ch):
    """Engine Night Studio renders with. 'muse' clips are made by the agent first; any shot
    still missing a clip is drawn by the fallback engine."""
    return ch.get('fallback_engine', 'anim2d') if ch.get('engine') == 'muse' else ch.get('engine', 'anim2d')


def muse_clips(p, out, ch):
    import muse_provider
    name = re.sub(r'[^A-Za-z0-9]+', '_', p.get('title', 'video')).strip('_') or 'video'
    return muse_provider.make_clips(p, os.path.join(out, name + '_work'), ch, log=log)


def render(project_path, out_dir, engine, models_dir):
    pipe = os.path.join(NS, 'pipeline.py')
    r = subprocess.run([sys.executable, pipe, project_path, '--out', out_dir, '--engine', engine, '--models', models_dir])
    p = json.load(open(project_path))
    name = re.sub(r'[^A-Za-z0-9]+', '_', p.get('title', 'video')).strip('_') or 'video'
    final = os.path.join(out_dir, name + '.mp4')
    if r.returncode != 0 or not os.path.exists(final):
        raise RuntimeError('render failed')
    tl = os.path.join(out_dir, name + '_work', 'timeline.json')
    return final, (json.load(open(tl)) if os.path.exists(tl) else [])


# ---------------------------------------------------------------- report
def report(lines):
    text = '\n'.join(lines)
    print('\n' + text)
    s = os.environ.get('GITHUB_STEP_SUMMARY')
    if s:
        open(s, 'a', encoding='utf-8').write(text + '\n')


# ---------------------------------------------------------------- commands
def cmd_status(cfg, a):
    today = now_local(cfg).date()
    rows = [f'## Studio Agent status ({today})', '', '| channel | due today? | uploads | last video |', '|---|---|---|---|']
    for k, ch in cfg['channels'].items():
        vids = load_state(k)['videos']
        last = vids[-1]['title'] + ' (' + vids[-1]['date'] + ')' if vids else '-'
        why = due_reason(k, ch, today)
        rows.append(f"| {ch.get('handle', k)} {'Shorts' if is_short(ch) else 'long'} | {'YES' if why is None else 'no: ' + why} | {len(vids)} | {last} |")
    report(rows)


def cmd_run(cfg, a):
    today = now_local(cfg).date()
    keys = list(cfg['channels'])
    if a.channel and a.channel != 'auto':
        if a.channel not in cfg['channels']:
            raise SystemExit(f'unknown channel {a.channel}; choose from {keys}')
        return run_one(cfg, a, a.channel, today)
    due = [k for k in keys if due_reason(k, cfg['channels'][k], today) is None]
    if not due:
        report(['## Studio Agent', '', 'No channel is due today. Nothing to do.'] +
               [f"- {cfg['channels'][k].get('handle', k)}: {due_reason(k, cfg['channels'][k], today)}" for k in keys])
        return
    # Shorts first: they are quick, so a slow long render can never cost the day's Short
    due.sort(key=lambda k: not is_short(cfg['channels'][k]))
    failed = []
    for key in due:
        try:
            run_one(cfg, argparse.Namespace(**vars(a)), key, today)
        except (Exception, SystemExit) as e:
            log(f'{key} FAILED: {e}')
            report([f"## Studio Agent: {cfg['channels'][key].get('handle', key)} ({key})", '', f'- FAILED: {e}'])
            failed.append(key)
    if failed:
        raise SystemExit('failed: ' + ', '.join(failed))


def locked(key):
    """Our three YouTube channels have one way up, with every check (owner, 2 Jan 2027)."""
    import variety
    return variety.base(key) in variety.CHANNELS


def run_one(cfg, a, key, today):
    ch = cfg['channels'][key]
    if not a.force and a.channel not in (None, 'auto'):
        why = due_reason(key, ch, today)
        if why and not a.dry_run:
            raise SystemExit(f'{key} is not due ({why}). Use --force to upload anyway.')
    out = os.path.join(a.out, key, today.isoformat())
    os.makedirs(out, exist_ok=True)
    log(f'channel: {ch.get("handle", key)} ({key}, {ch.get("format", "long")})')

    if not a.dry_run and locked(key):
        log('LOCKED: this channel uploads only through "Upload Ready Video" (it runs every rule). Making the video as a DRY RUN.')
        a.dry_run = True

    # credentials first, so we fail fast before spending an hour rendering
    yt = None
    if not a.dry_run:
        from youtube import YouTube
        tok = os.environ.get(ch['token_secret'], '').strip()
        if not tok or not os.environ.get('YT_CLIENT_ID'):
            log('no YouTube secrets for this channel: switching to DRY RUN (video is made, not uploaded)')
            a.dry_run = True
        else:
            yt = YouTube(os.environ['YT_CLIENT_ID'], os.environ.get('YT_CLIENT_SECRET', ''), tok, log=log)
            me = yt.verify_channel(ch.get('expected_channel_id', ''), ch.get('handle', ''))
            log(f"  token belongs to {me['title']} {me['handle']} ({me['id']}): OK")

    if a.project:
        p = json.load(open(a.project)); topic, src = p.get('topic', p['title']), 'project file'
    else:
        topic, src = choose_topic(key, ch, cfg, a.llm, a.model, a.topic)
        log(f'topic ({src}): {topic}')
        p = write_script(topic, ch, a.llm, a.model)
    ok, notes = quality_check(p, ch, key)
    log('quality:', '; '.join(notes))
    if not ok:
        raise SystemExit('quality check failed: ' + '; '.join(notes))
    ppath = os.path.join(out, 'project.json')
    json.dump(p, open(ppath, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)

    used_muse = muse_clips(p, out, ch) if ch.get('engine') == 'muse' else 0
    if used_muse:
        notes.append(f'{used_muse} Meta Muse clips')
    final, timeline = render(ppath, out, render_engine(ch), a.models)
    import thumbnail
    thumb = thumbnail.make(final, p['title'], os.path.join(out, 'thumbnail.jpg'))
    desc = build_description(p, ch, timeline)
    tags = build_tags(p, ch)
    open(os.path.join(out, 'youtube_info.txt'), 'w', encoding='utf-8').write(
        f"TITLE\n{p['title']}\n\nDESCRIPTION\n{desc}\n\nTAGS\n{', '.join(tags)}\n")

    entry = {'date': today.isoformat(), 'topic': topic, 'title': p['title'], 'source': src,
             'file': os.path.relpath(final, ROOT), 'status': 'made'}
    if not a.dry_run:
        pub = publish_at(ch, cfg)
        vid = yt.upload(final, p['title'], desc, tags, ch.get('category_id', '27'), ch.get('privacy', 'private'),
                        publish_at=pub)
        if not is_short(ch):            # Shorts show a frame of the video, not a custom thumbnail
            yt.set_thumbnail(vid, thumb)
        entry.update(status='uploaded', video_id=vid, privacy=ch.get('privacy', 'private'),
                     url=f'https://youtu.be/{vid}')
        if pub:
            entry['publish_at'] = pub
            log(f'  scheduled: goes public at {pub} UTC ({ch["publish_time"]} local)')
    if not a.dry_run or a.remember:
        st = load_state(key); st['videos'].append(entry); save_state(key, st)
    report([f"## Studio Agent: {ch.get('handle', key)} ({key})", '',
            f"- topic ({src}): {topic}", f"- title: {p['title']}", f"- checks: {'; '.join(notes)}",
            f"- video: {entry['file']}",
            f"- status: {entry['status']}" + (f" ({entry.get('privacy')}) {entry.get('url')}" if entry.get('url') else ' (dry run, not uploaded)'),
            (f"- scheduled: private now, goes PUBLIC automatically at {ch['publish_time']} (Pakistan time)" if entry.get('publish_at') else ''),
            '', ('Next: watch it once in YouTube Studio before then; to stop it, change the schedule there.' if entry.get('publish_at')
                 else 'Next: open YouTube Studio, watch it once, then switch it to Public.') if entry.get('url') else ''])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    sub.add_parser('status')
    r = sub.add_parser('run')
    r.add_argument('--channel', default='auto')
    r.add_argument('--topic', default='')
    r.add_argument('--project', default='', help='use an existing project.json instead of writing a script')
    r.add_argument('--dry-run', action='store_true', help='make the video but do not upload')
    r.add_argument('--remember', action='store_true', help='with --dry-run: still save the topic in memory')
    r.add_argument('--force', action='store_true', help='upload even if the channel is not due today')
    r.add_argument('--out', default=os.path.join(ROOT, 'agent_output'))
    r.add_argument('--llm', default=os.environ.get('LLM_BACKEND') or 'auto',
                   help='auto (every AI with a key: OmniRoute, Gemini, Groq) | gemini | groq | omniroute | ollama')
    r.add_argument('--model', default='qwen2.5:7b', help='Ollama model, only used when --llm ollama')
    r.add_argument('--models', default=os.path.expanduser('~/.cache/kokoro'), help='Kokoro voice model folder')
    a = ap.parse_args()
    cfg = load_config()
    if a.cmd == 'status':
        cmd_status(cfg, a)
    else:
        a.topic = a.topic.strip() or None
        cmd_run(cfg, a)


if __name__ == '__main__':
    main()
