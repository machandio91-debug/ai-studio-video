#!/bin/bash
# Night Studio on your own PC (Nvidia GPU, Ubuntu/WSL) or a rented GPU (RunPod / Vast.ai).
# Usage:  bash setup_local.sh   then   python3 run_night.py topics.txt --out ~/Night_Studio --engine ltx
set -e
sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg curl python3-pip
pip install -U torch diffusers transformers accelerate sentencepiece ftfy imageio imageio-ffmpeg kokoro-onnx soundfile
command -v ollama >/dev/null || curl -fsSL https://ollama.com/install.sh | sh
(ollama serve >/dev/null 2>&1 &) ; sleep 5
ollama pull qwen2.5:7b
nvidia-smi --query-gpu=name,memory.total --format=csv || echo "WARNING: no Nvidia GPU found"
echo "Ready. Edit topics.txt, then: python3 run_night.py topics.txt --out ~/Night_Studio --engine ltx"
