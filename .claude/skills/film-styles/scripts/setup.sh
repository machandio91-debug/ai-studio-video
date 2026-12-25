#!/bin/sh
# Get the Lemo-Opuscar style library (99 film looks made in code) into ~/lemo-opuscar, OUTSIDE this public repo.
#   sh setup.sh            clone the pinned, reviewed version (~1 min) and install its renderer packages
#   sh setup.sh list       list the styles (folder | name | good for)
#   sh setup.sh demo SLUG  also fetch one style's demo code, to learn a technique (never to copy its story)
# Pinned on purpose: we do not run whatever upstream pushed last night. To update: read the upstream changes + LICENSE,
# then change PIN here.
set -e
PIN=439b98af08b04400f8fd8a8dd19cd773c0c96532
LIB=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}
if [ ! -d "$LIB/.git" ]; then
  [ -e "$LIB" ] && { echo "$LIB exists but is not a clone of the library; set LEMO_OPUSCAR_HOME to another folder"; exit 1; }
  git clone -q --filter=blob:none --no-checkout https://github.com/lemomo-ai/lemo-opuscar.git "$LIB"
  git -C "$LIB" sparse-checkout set --no-cone '/*' '!/styles/*/demo/' '!/styles/*/poster.jpg' '!/styleboard/' '!/docs/'
fi
if [ "$(git -C "$LIB" rev-parse HEAD)" != "$PIN" ] || [ ! -f "$LIB/AGENTS.md" ]; then
  git -C "$LIB" cat-file -e "$PIN" 2>/dev/null || git -C "$LIB" fetch -q origin "$PIN"
  git -C "$LIB" checkout -q --detach "$PIN"
fi
case "${1:-}" in
  list)
    python3 - "$LIB" <<'PY'
import glob, json, sys
for f in sorted(glob.glob(sys.argv[1] + '/styles/*/style.json')):
    if '/_template/' in f: continue
    s = json.load(open(f))
    print(f"{s['slug']:24} {s['en']:34} {s.get('category_en',''):24} {', '.join(s.get('uses', []))}" + ('  [needs an image generator]' if s.get('needs') else ''))
PY
    exit 0 ;;
  demo)
    [ -f "$LIB/styles/$2/STYLE.md" ] || { echo "no style '$2' (see: sh setup.sh list)"; exit 1; }
    git -C "$LIB" sparse-checkout add "/styles/$2/demo/"; echo "$LIB/styles/$2/demo"; exit 0 ;;
esac
# Only the Node packages: the browser is the one already on this machine, voice / music / mix are our own tools.
[ -d "$LIB/node_modules/playwright-core" ] || (cd "$LIB" && npm ci --no-audit --no-fund --loglevel=error)
for c in "$PLAYWRIGHT_CHROME" /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell; do
  [ -n "$c" ] && [ -x "$c" ] && { echo "export PLAYWRIGHT_CHROME=$c LEMO_ANGLE=swiftshader"; break; }
done
echo "LIB=$LIB"
