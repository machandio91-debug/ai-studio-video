"""
Flat-vector icon library for the anim2d engine: Microsoft Fluent Emoji, "Flat" style.
https://github.com/microsoft/fluentui-emoji  (MIT license: free for commercial and monetized use)

The icons are downloaded once (about 30 MB, sparse git clone) into ~/.cache/night_studio/
and searched by keyword, so a shot like "a volcano erupts over the ocean" gets the volcano
and wave icons.
"""
import json, os, re, subprocess

CACHE = os.environ.get('NIGHT_STUDIO_CACHE', os.path.expanduser('~/.cache/night_studio'))
SRC = os.path.join(CACHE, 'fluent-emoji-src')
REPO = 'https://github.com/microsoft/fluentui-emoji.git'
SKIP_GROUPS = {'Flags'}
SKIP_WORDS = {'middle finger', 'pile of poo', 'bikini', 'kiss', 'couple', 'lips', 'tongue', 'drop of blood', 'syringe',
              'pill', 'cigarette', 'beer', 'wine', 'cocktail', 'bottle with popping cork', 'pistol', 'bomb', 'knife'}
STOP = {'the', 'a', 'an', 'of', 'and', 'to', 'in', 'on', 'with', 'for', 'at', 'by', 'from', 'is', 'are', 'it', 'its',
        'this', 'that', 'shot', 'close', 'wide', 'view', 'scene', 'camera', 'slow', 'over', 'into', 'up', 'down',
        'light', 'lighting', 'detailed', 'cinematic', 'night', 'off', 'day', 'time', 'very', 'more', 'most', 'face', 'hand', 'sign', 'symbol', 'button', 'mark', 'square'}


def ensure(log=print):
    """Download the icons if needed. Returns the assets folder or None (engine then works without icons)."""
    assets = os.path.join(SRC, 'assets')
    if os.path.isdir(assets) and len(os.listdir(assets)) > 1000:
        return assets
    os.makedirs(CACHE, exist_ok=True)
    try:
        if not os.path.isdir(SRC):
            subprocess.run(['git', 'clone', '-q', '--depth', '1', '--filter=blob:none', '--sparse', REPO, SRC], check=True, timeout=600)
        subprocess.run(['git', '-C', SRC, 'sparse-checkout', 'set', '--no-cone', '/assets/*/Flat/*.svg',
                        '/assets/*/Default/Flat/*.svg', '/assets/*/metadata.json', '/LICENSE'], check=True, timeout=900)
        return assets
    except Exception as e:
        log(f'   icon library not available ({e}); continuing without icons')
        return None


def _stem(w):
    w = w.lower()
    for suf in ('ies', 'es', 's'):
        if len(w) > 4 and w.endswith(suf):
            return w[:-len(suf)] + ('y' if suf == 'ies' else '')
    return w


_INDEX = None


def index(log=print):
    global _INDEX
    if _INDEX is not None:
        return _INDEX
    assets = ensure(log)
    _INDEX = []
    if not assets:
        return _INDEX
    for name in sorted(os.listdir(assets)):
        d = os.path.join(assets, name)
        try:
            meta = json.load(open(os.path.join(d, 'metadata.json'), encoding='utf-8'))
        except Exception:
            continue
        cl = meta.get('cldr', '').lower()
        if meta.get('group') in SKIP_GROUPS or cl in SKIP_WORDS or any(g in cl for g in ('square', 'circle', 'diamond', 'button', 'check mark', 'arrow')):
            continue
        svg = None
        for sub in ('Flat', os.path.join('Default', 'Flat')):
            p = os.path.join(d, sub)
            if os.path.isdir(p):
                fs = [f for f in os.listdir(p) if f.endswith('.svg')]
                if fs:
                    svg = os.path.join(p, fs[0]); break
        if not svg:
            continue
        name_words = {_stem(w) for w in re.findall(r'[a-z]+', meta.get('cldr', name).lower())} - STOP
        kw = {_stem(w) for k in meta.get('keywords', []) for w in re.findall(r'[a-z]+', k.lower())} - STOP
        _INDEX.append((meta.get('cldr', name), name_words, kw, svg))
    log(f'   icon library: {len(_INDEX)} flat icons')
    return _INDEX


def find(text, n=3, log=print):
    """Best matching icon SVG paths for a sentence, most relevant first (may be empty)."""
    words = [_stem(w) for w in re.findall(r'[a-zA-Z]+', text or '')]
    words = [w for w in words if w not in STOP and len(w) > 2]
    if not words:
        return []
    scored = []
    for name, nw, kw, svg in index(log):
        s = 0.0; hit = set()
        for i, w in enumerate(words):
            pos = 1.0 / (1 + i * 0.08)            # earlier words in the shot matter a bit more
            if w in nw:
                s += 3.0 * pos; hit.add(w)
            elif w in kw:
                s += 1.0 * pos; hit.add(w)
        if s > 0:
            s -= 0.3 * (len(nw) - 1)              # prefer simple, specific icons ("volcano" over "man volcanologist")
            scored.append((s, name, svg, hit))
    scored.sort(key=lambda x: -x[0])
    out, covered = [], set()
    for s, name, svg, hit in scored:
        if s < 1.4 or hit <= covered:             # each extra icon must show something new
            continue
        out.append(svg); covered |= hit
        if len(out) >= n:
            break
    return out
