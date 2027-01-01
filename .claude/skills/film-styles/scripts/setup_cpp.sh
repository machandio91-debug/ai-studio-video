#!/bin/sh
# Get the 630 "C++ 3D Styles" (petergpt/cpp-3d-styles, MIT) into ~/cpp-3d-styles, OUTSIDE this public repo. Free, no GPU.
#   sh setup_cpp.sh                     clone the pinned, reviewed version
#   sh setup_cpp.sh find "wet neon"     up to three styles for a description
#   sh setup_cpp.sh show 370            the recipe of one style
#   sh setup_cpp.sh engine 370          copy its code out and print the --engine folder for cpp_shot.py
# Pinned on purpose: to update, read the upstream changes + LICENSE, then change PIN.
set -e
PIN=21d98c164488e72c8a36d21b4824247d39ea9118
LIB=${CPP_STYLES_HOME:-$HOME/cpp-3d-styles}
for c in clang++ ffmpeg python3; do command -v $c >/dev/null || { echo "missing: $c (apt-get install -y clang ffmpeg)"; exit 1; }; done
if [ ! -d "$LIB/.git" ]; then
  [ -e "$LIB" ] && { echo "$LIB exists but is not a clone of the library; set CPP_STYLES_HOME to another folder"; exit 1; }
  GIT_LFS_SKIP_SMUDGE=1 git clone -q --filter=blob:none --no-checkout https://github.com/petergpt/cpp-3d-styles.git "$LIB"
  git -C "$LIB" sparse-checkout set --no-cone '/*' '!/films/' '!/docs/' '!/viewer/' '!/examples/'
fi
if [ "$(git -C "$LIB" rev-parse HEAD)" != "$PIN" ] || [ ! -f "$LIB/styles.py" ]; then
  git -C "$LIB" cat-file -e "$PIN" 2>/dev/null || git -C "$LIB" fetch -q --depth 1 origin "$PIN"
  git -C "$LIB" checkout -q --detach "$PIN"
fi
case "${1:-}" in
  find|show) cmd=$1; shift; exec python3 "$LIB/styles.py" "$cmd" "$@" ;;
  engine)
    out="$LIB-work/$2"
    [ -d "$out" ] || { mkdir -p "$LIB-work"; python3 "$LIB/styles.py" extract "$2" "$out" >/dev/null; }
    for d in "$out"/src/*/; do echo "${d%/}"; done ;;
  *) echo "LIB=$LIB" ;;
esac
