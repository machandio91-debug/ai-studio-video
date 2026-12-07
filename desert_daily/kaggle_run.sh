#!/bin/bash
# Push the clip-making notebook to Kaggle (free T4 GPU), wait for it, download clip1..7.mp4 into work/clips.
set -e
# secrets pasted from a phone often carry a trailing newline/space: strip it
for v in KAGGLE_USERNAME KAGGLE_KEY KAGGLE_API_TOKEN; do
  val=$(printf %s "${!v}" | tr -d '[:space:]')
  if [ -n "$val" ]; then export "$v=$val"; else unset "$v"; fi
done
: "${KAGGLE_USERNAME:?KAGGLE_USERNAME secret missing}"
# shape check only (never prints the secret)
if [ -n "$KAGGLE_API_TOKEN" ]; then
  t="$KAGGLE_API_TOKEN"
  echo "token check: length=${#t} starts_KGAT=$([[ $t == KGAT_* ]] && echo yes || echo no) looks_json=$([[ $t == *'{'* ]] && echo yes || echo no) has_quotes=$([[ $t == *'"'* ]] && echo yes || echo no)"
  # a whole kaggle.json pasted by mistake: pull username/key out of it
  if [[ $t == *'"key"'* ]]; then
    export KAGGLE_KEY=$(printf %s "$t" | python3 -c 'import json,sys;print(json.load(sys.stdin)["key"])'); unset KAGGLE_API_TOKEN
    echo "token secret holds kaggle.json: using its key"
  fi
fi
python desert_daily/daily.py kernel work/kernel "$KAGGLE_USERNAME"
K="$KAGGLE_USERNAME/desert-daily-clips"
kaggle kernels push -p work/kernel
seen_running=0
for i in $(seq 1 280); do                     # up to ~4.7 hours
  sleep 60
  s=$(kaggle kernels status "$K" 2>&1 || true)
  echo "[$i min] $s"
  case "$s" in
    *RUNNING*|*running*|*QUEUED*|*queued*) seen_running=1 ;;
    *COMPLETE*|*complete*)
      # right after a push the old version can still read "complete": wait until the new one has started
      if [ $seen_running = 1 ] || [ $i -ge 6 ]; then break; fi ;;
    *ERROR*|*error*|*CANCEL*|*cancel*)
      mkdir -p work/klog; kaggle kernels output "$K" -p work/klog || true
      tail -50 work/klog/*.log 2>/dev/null || true
      exit 1 ;;
  esac
done
mkdir -p work/clips
kaggle kernels output "$K" -p work/clips
ls -la work/clips
for n in 1 2 3 4 5 6 7; do test -s "work/clips/clip$n.mp4" || { echo "clip$n.mp4 missing"; exit 1; }; done
