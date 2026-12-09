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
# defaults = the daily Short; the long video sets KSCRIPT=desert_daily/long.py KSLUG=desert-long-shots KOUT=work/shots
SCRIPT=${KSCRIPT:-desert_daily/daily.py}; SLUG=${KSLUG:-desert-daily-clips}; OUT=${KOUT:-work/clips}; KD=work/kernel-$SLUG
K="$KAGGLE_USERNAME/$SLUG"
# wait for the notebook; returns 0 = finished, 2 = never got a GPU (still queued after $2 minutes)
wait_kernel() {
  local max=$1 qmax=$2 seen_running=0
  for i in $(seq 1 "$max"); do
    sleep 60
    s=$(kaggle kernels status "$K" 2>&1 || true)
    echo "[$i min] $s"
    case "$s" in
      *RUNNING*|*running*) seen_running=1 ;;
      *QUEUED*|*queued*)
        if [ $seen_running = 0 ] && [ "$i" -ge "$qmax" ]; then return 2; fi ;;
      *COMPLETE*|*complete*)
        # right after a push the old version can still read "complete": wait until the new one has started
        if [ $seen_running = 1 ] || [ "$i" -ge 6 ]; then return 0; fi ;;
      *ERROR*|*error*|*CANCEL*|*cancel*)
        mkdir -p work/klog; kaggle kernels output "$K" -p work/klog || true
        tail -50 work/klog/*.log 2>/dev/null || true
        exit 1 ;;
    esac
  done
  echo "Kaggle did not finish in time"; exit 1
}
# was the last finished notebook made for THIS job? (another run may have pushed a different one)
same_job() {
  rm -rf work/kpull work/knew; kaggle kernels pull "$K" -p work/kpull >/dev/null 2>&1 || return 1
  python "$SCRIPT" kernel work/knew "$KAGGLE_USERNAME" NvidiaTeslaT4 >/dev/null
  python - <<'PY'
import glob, sys
new = open(glob.glob('work/knew/*.py')[0]).read()
old = ''.join(open(f).read() for f in glob.glob('work/kpull/*') if f.endswith(('.py', '.ipynb')))
keys = [l.strip() for l in new.splitlines() if l.startswith('JOB =')]
sys.exit(0 if keys and all(k in old for k in keys) else 1)
PY
}
use_output() { mkdir -p "$OUT"; kaggle kernels output "$K" -p "$OUT"; python "$SCRIPT" check "$OUT"; }
st=$(kaggle kernels status "$K" 2>&1 || true); echo "last notebook: $st"
# KREUSE=1: do not run Kaggle again, just download the last finished output (rebuild with new music/text)
if [ "${KREUSE:-0}" = 1 ]; then
  case "$st" in *COMPLETE*|*complete*) ;; *) echo "Notebook not finished yet"; exit 1 ;; esac
  same_job || { echo "The finished Kaggle notebook was made for a different video: not reusing it"; exit 1; }
  use_output; exit 0
fi
# saves GPU time: the same job already finished on Kaggle (e.g. a cancelled run) -> just use it
case "$st" in *COMPLETE*|*complete*)
  if same_job && use_output; then echo "Reused the finished Kaggle output for this job"; exit 0; fi
  rm -rf "$OUT" ;;
esac
# push once and wait: pushing again sends the notebook to the back of Kaggle's GPU queue.
# KQMAX = minutes we accept waiting in the queue (busy days on Kaggle can take hours)
python "$SCRIPT" kernel "$KD" "$KAGGLE_USERNAME" NvidiaTeslaT4
kaggle kernels push -p "$KD"
rc=0; wait_kernel ${KWAIT:-200} ${KQMAX:-60} || rc=$?
if [ $rc = 2 ]; then echo "NO KAGGLE GPU: still queued after ${KQMAX:-60} min (Kaggle busy). The notebook stays queued: re-run later with reuse=true once it has finished."; exit 1; fi
mkdir -p "$OUT"
kaggle kernels output "$K" -p "$OUT"
ls "$OUT" | head -100
python "$SCRIPT" check "$OUT"
