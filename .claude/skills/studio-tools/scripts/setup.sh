#!/bin/sh
# Installs the extra video tools OUTSIDE this repo, in ~/studio-tools. Only what you ask for:
#   sh setup.sh manim | blender | librosa | pixelfx | shotcraft | earshot | cinetic | upscale | diagrams | papers | skillscan | soundbox | all   (all = everything but soundbox: 11 GB)
# (react-three-rapier is an npm package: `npm ci` in remotion/ brings it.)
set -e
T="$HOME/studio-tools"; mkdir -p "$T"
[ $# -gt 0 ] || { sed -n 2,4p "$0"; exit 1; }

venv() { # name, import check, packages...
  d="$T/venv-$1"; mod="$2"; shift 2
  if "$d/bin/python" -W ignore -c "import $mod" 2>/dev/null; then echo "ok (already there): $d"; return; fi
  python3 -m venv "$d"
  "$d/bin/pip" -q --disable-pip-version-check install "$@"
  "$d/bin/python" -W ignore -c "import $mod"
  echo "ok: $d"
}
repo() { # name, url, pinned commit
  d="$T/$1"
  if [ "$(git -C "$d" rev-parse HEAD 2>/dev/null)" = "$3" ]; then echo "ok (already there): $d"; return; fi
  mkdir -p "$d"; git -C "$d" init -q
  git -C "$d" fetch -q --depth 1 "$2" "$3"
  git -C "$d" checkout -q --detach "$3"
  echo "ok: $d"
}
apt_get() { # system packages, when missing
  [ "$(id -u)" = 0 ] && A= || A=sudo
  $A apt-get install -y -q "$@" >/dev/null 2>&1 || { $A apt-get update -q >/dev/null; $A apt-get install -y -q "$@" >/dev/null; }
}
for t in "$@"; do case "$t" in
  manim)
    pkg-config --exists pangocairo 2>/dev/null || { [ "$(id -u)" = 0 ] && S= || S=sudo
      P="libpango1.0-dev libcairo2-dev pkg-config python3-dev"
      $S apt-get install -y -q $P >/dev/null 2>&1 || { $S apt-get update -q >/dev/null; $S apt-get install -y -q $P >/dev/null; }; }
    venv manim manim manim==0.22.1 ;;
  blender) venv bpy bpy bpy==5.3.1 ;;   # needs Python 3.13
  librosa) venv audio librosa librosa==1.1.0 soundfile ;;
  earshot) venv earshot earshot "earshot @ git+https://github.com/Leonxlnx/earshot@613c86743cc912c1dbbbf7a8c54ac472184b5b05" ;;
  soundbox) repo soundbox https://github.com/mirli-ai/soundbox.git 7d250b85321f09ef830570de3c3804a95fa4d1af
    cd "$T/soundbox"
    [ -d node_modules ] || npm install --no-audit --no-fund --silent
    [ -f server/dist/.built ] || { npm run build --silent >/dev/null; touch server/dist/.built; }
    # audio.cpp engine; the release lookup sometimes answers 403 in the cloud, so skip it when it is there and retry when not
    ls "$HOME"/.mirli/bin/audiocpp/*/audiocpp_cli >/dev/null 2>&1 || npx mirli model install audiocpp --version v0.9.9 >/dev/null \
      || { sleep 15; npx mirli model install audiocpp --version v0.9.9 >/dev/null; }
    echo "ok: $T/soundbox (weights: npx mirli pull audiocpp-midashenglm-gen | audiocpp-ace-step)" ;;
  pixelfx) repo pixelfx https://github.com/patch-gg/pixelfx.git 5294518ce7c72e48b6100a744596e0acf57f2826
    [ -d "$T/pixelfx/node_modules" ] || (cd "$T/pixelfx" && npm ci --no-audit --no-fund --silent) ;;
  shotcraft) repo video-shotcraft https://github.com/Vincentwei1021/video-shotcraft.git ab34074c46f78e9bce3ea8455203d5c684f136eb ;;
  cinetic) repo cinetic https://github.com/Leonxlnx/cinetic.git 07e41b240ad41e3831732b2257e491882b6c4ef3
    ldconfig -p | grep -q libEGL.so.1 || apt_get libegl1 libgl1
    venv cinetic skia numpy scipy skia-python==144.1 uharfbuzz opencv-python-headless ;;
  upscale) d="$T/upscale"   # Real-ESRGAN, the engine family behind Upscayl; runs on the CPU through Mesa
    if [ ! -x "$d/realesrgan-ncnn-vulkan" ]; then
      mkdir -p "$d"; z="$d/r.zip"
      curl -fsSL -o "$z" https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-ubuntu.zip
      echo "e5aa6eb131234b87c0c51f82b89390f5e3e642b7b70f2b9bbe95b6a285a40c96  $z" | sha256sum -c --quiet
      (cd "$d" && python3 -I -m zipfile -e r.zip . && rm r.zip input.jpg input2.jpg onepiece_demo.mp4 && chmod +x realesrgan-ncnn-vulkan)
    fi
    ls /usr/share/vulkan/icd.d/*.json >/dev/null 2>&1 || apt_get libvulkan1 mesa-vulkan-drivers
    echo "ok: $d" ;;
  diagrams) repo diagram-design https://github.com/cathrynlavery/diagram-design.git 53c31583f133f4688563c1801725712152f3729f ;;
  papers) d="$T/science-skills"; c=cf1d86a151032053f89089b79f24642240b754cb   # only 2 of its 177 skills
    if [ "$(git -C "$d" rev-parse HEAD 2>/dev/null)" != "$c" ]; then
      mkdir -p "$d"; git -C "$d" init -q
      git -C "$d" sparse-checkout set skills/paper-lookup skills/scientific-critical-thinking
      git -C "$d" remote get-url origin >/dev/null 2>&1 || git -C "$d" remote add origin https://github.com/K-Dense-AI/scientific-agent-skills.git
      git -C "$d" fetch -q --depth 1 --filter=blob:none origin "$c"
      git -C "$d" checkout -q --detach "$c"
    fi
    echo "ok: $d" ;;
  skillscan) venv skillscan skillspector skillspector==2.14.0 ;;   # NVIDIA SkillSpector, Apache-2.0
  all) sh "$0" diagrams papers librosa earshot pixelfx shotcraft cinetic upscale manim blender skillscan ;;
  *) echo "unknown tool: $t"; exit 1 ;;
esac; done
