#!/bin/bash
# Keep a finished Short on the branch "neon-videos" (owner, 27 Dec 2026) so the Facebook chat can post the same file.
# Usage: bash pipelines/neon_short/keep_video.sh neonpulse2d_<topic>     Never touches main or the working tree.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
P="ready/$1/video.mp4"; B=neon-videos
test -s "$P"
export GIT_INDEX_FILE="$(mktemp -u)"; trap 'rm -f "$GIT_INDEX_FILE"' EXIT
PARENT=()
if [ -n "$(git ls-remote origin "refs/heads/$B")" ]; then
  git fetch -q origin "$B"; TIP=$(git rev-parse FETCH_HEAD); git read-tree "$TIP"; PARENT=(-p "$TIP")
fi
BLOB=$(git hash-object -w "$P")
git update-index --add --cacheinfo "100644,$BLOB,$P"
C=$(git commit-tree "$(git write-tree)" "${PARENT[@]}" -m "Neon Pulse 2D video: $1")
git push -q origin "$C:refs/heads/$B"
echo "KEPT $P on $B ($C)"
