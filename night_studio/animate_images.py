#!/usr/bin/env python3
"""
Animate your own pictures into short realistic clips with an open-source model on a free GPU
(Kaggle or Colab), then join them into one video with step labels and music.

  python animate_images.py photos/ --prompts prompts.txt --out clips/ --engine ltx
  python animate_images.py photos/ --prompts prompts.txt --out clips/ --join final.mp4 --labels labels.txt

photos/      01.jpg, 02.jpg, ... (any names; sorted order is the video order)
prompts.txt  one motion prompt per line, same order as the photos ("she wipes the pot with a cloth")
labels.txt   optional, one on-screen label per line ("Step 1 · Wipe them clean"); empty line = no label

Engines (all free, open source):
  ltx    Lightricks LTX-Video image-to-video (Apache-2.0). Fits a free 16 GB T4. Default.
  wan22  Wan 2.2 TI2V-5B (Apache-2.0). Sharper, much slower on a T4.
  still  no GPU: gentle zoom on the photo (for testing the join step anywhere)

Clips that already exist are skipped, so a stopped run continues where it left off.
"""
import argparse, glob, os, subprocess, sys

MODELS = {
    'ltx': dict(model='Lightricks/LTX-Video', width=704, height=1216, frames=121, fps=24, steps=40, guidance=3.0),
    'wan22': dict(model='Wan-AI/Wan2.2-TI2V-5B-Diffusers', width=704, height=1280, frames=121, fps=24, steps=40, guidance=5.0),
}
NEG = 'worst quality, blurry, jittery, distorted, deformed hands, extra fingers, morphing face, text, watermark, logo'


def log(*a):
    print(*a, flush=True)


def fit(img, w, h):
    from PIL import Image
    im = Image.open(img).convert('RGB')
    r = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


class Animator:
    def __init__(self, engine, landscape=False):
        self.engine = engine
        self.cfg = dict(MODELS.get(engine, {}))
        if landscape and self.cfg:
            self.cfg['width'], self.cfg['height'] = self.cfg['height'], self.cfg['width']
        self.pipe = None

    def load(self):
        if self.pipe is not None or self.engine == 'still':
            return
        import torch
        dtype = torch.bfloat16 if torch.cuda.is_available() and torch.cuda.is_bf16_supported() else torch.float16
        log(f'loading {self.cfg["model"]} ({dtype}); first run downloads several GB')
        if self.engine == 'ltx':
            from diffusers import LTXImageToVideoPipeline
            pipe = LTXImageToVideoPipeline.from_pretrained(self.cfg['model'], torch_dtype=dtype)
        else:
            from diffusers import AutoencoderKLWan, WanImageToVideoPipeline
            vae = AutoencoderKLWan.from_pretrained(self.cfg['model'], subfolder='vae', torch_dtype=torch.float32)
            pipe = WanImageToVideoPipeline.from_pretrained(self.cfg['model'], vae=vae, torch_dtype=dtype)
        vram = torch.cuda.get_device_properties(0).total_memory / 2**30 if torch.cuda.is_available() else 0
        if vram < 30:
            pipe.enable_model_cpu_offload()
        else:
            pipe.to('cuda')
        try:
            pipe.vae.enable_tiling()
        except Exception:
            pass
        self.pipe = pipe

    def animate(self, img, prompt, out, seconds=5, seed=0):
        if self.engine == 'still':
            fr = 30 * seconds
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-loop', '1', '-i', img, '-t', str(seconds), '-vf',
                            f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='1+0.0008*on':d={fr}:s=1080x1920:fps=30,format=yuv420p",
                            '-c:v', 'libx264', '-crf', '20', out], check=True)
            return
        import torch
        from diffusers.utils import export_to_video
        self.load(); c = self.cfg
        frames = self.pipe(image=fit(img, c['width'], c['height']), prompt=prompt, negative_prompt=NEG,
                           width=c['width'], height=c['height'], num_frames=c['frames'],
                           num_inference_steps=c['steps'], guidance_scale=c['guidance'],
                           generator=torch.Generator(device='cpu').manual_seed(seed)).frames[0]
        tmp = out + '.tmp.mp4'
        export_to_video(frames, tmp, fps=c['fps'])
        os.replace(tmp, out)


def join(clips, labels, out, music=None, w=1080, h=1920):
    """Concatenate clips (crossfaded), burn simple step labels, add optional music."""
    tmpdir = os.path.dirname(os.path.abspath(out))
    parts = []
    for i, c in enumerate(clips):
        p = os.path.join(tmpdir, f'_part{i:02d}.mp4')
        lab = (labels[i] if i < len(labels) else '').replace("'", "’").replace(':', '\\:')
        vf = f'scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},fps=30,format=yuv420p'
        if lab:
            font = next((f for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if os.path.exists(f)), None)
            ff = f":fontfile={font}" if font else ''
            vf += (f",drawtext=text='{lab}'{ff}:fontsize={int(h * 0.032)}:fontcolor=0x3b2f28:box=1:boxcolor=0xfaf6ee@0.92:"
                   f"boxborderw=28:x=(w-text_w)/2:y=h*0.80")
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', c, '-an', '-vf', vf, '-c:v', 'libx264', '-crf', '19', p], check=True)
        parts.append(p)
    lst = os.path.join(tmpdir, '_list.txt')
    open(lst, 'w').write(''.join(f"file '{os.path.basename(p)}'\n" for p in parts))
    silent = os.path.join(tmpdir, '_silent.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', silent], check=True)
    if music:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', silent, '-stream_loop', '-1', '-i', music, '-map', '0:v', '-map', '1:a',
                        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    else:
        os.replace(silent, out)
    for p in parts + [lst]:
        if os.path.exists(p):
            os.remove(p)
    if os.path.exists(silent):
        os.remove(silent)
    log('FINAL:', out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('photos'); ap.add_argument('--prompts', required=True)
    ap.add_argument('--out', default='clips'); ap.add_argument('--engine', default='ltx', choices=['ltx', 'wan22', 'still'])
    ap.add_argument('--seconds', type=int, default=5, help='only for engine still (AI engines make ~5 s)')
    ap.add_argument('--landscape', action='store_true', help='16:9 instead of vertical 9:16')
    ap.add_argument('--join', default='', help='also join all clips into this mp4')
    ap.add_argument('--labels', default='', help='labels file for --join'); ap.add_argument('--music', default='')
    a = ap.parse_args()
    photos = sorted(f for f in glob.glob(os.path.join(a.photos, '*')) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')))
    prompts = [l.strip() for l in open(a.prompts, encoding='utf-8') if l.strip()]
    if len(prompts) < len(photos):
        sys.exit(f'{len(photos)} photos but only {len(prompts)} prompts')
    os.makedirs(a.out, exist_ok=True)
    anim = Animator(a.engine, a.landscape); clips = []
    for i, (img, pr) in enumerate(zip(photos, prompts)):
        out = os.path.join(a.out, f'clip_{i + 1:02d}.mp4'); clips.append(out)
        if os.path.exists(out):
            log(f'{i + 1}/{len(photos)} already done'); continue
        log(f'{i + 1}/{len(photos)} {os.path.basename(img)}: {pr[:70]}')
        anim.animate(img, pr, out, a.seconds, seed=i)
    if a.join:
        labels = open(a.labels, encoding='utf-8').read().splitlines() if a.labels else []
        w, h = (1920, 1080) if a.landscape else (1080, 1920)
        join(clips, labels, a.join, a.music or None, w, h)


if __name__ == '__main__':
    main()
