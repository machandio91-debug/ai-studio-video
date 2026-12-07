"""Microsoft Fluent Emoji icons (MIT license, https://github.com/microsoft/fluentui-emoji).
Downloads on demand and caches. Usage in a scene file:
    from fluent import icon
    img = icon("Rocket", 300)                 # flat vector style (default)
    img = icon("Spouting whale", 300, "3d")   # 3D style
Folder names are the asset names in the repo (e.g. "Mount fuji", "Ship", "Leopard", "Eagle").
Flat SVGs need `pip install -q cairosvg`."""
import io, os, urllib.parse, urllib.request
from PIL import Image

BASE = "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets"
CACHE = os.environ.get("FLUENT_CACHE", os.path.join(os.path.dirname(os.path.abspath(__file__)), ".fluent_cache"))


def _fetch(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return r.read()


def icon(name, size, style="flat"):
    os.makedirs(CACHE, exist_ok=True)
    slug = name.lower().replace(" ", "_").replace("-", "_")
    path = os.path.join(CACHE, f"{slug}_{style}_{size}.png")
    if not os.path.exists(path):
        folder = urllib.parse.quote(name)
        url_slug = name.lower().replace(" ", "_")  # file names keep hyphens, e.g. "T-rex" -> t-rex_flat.svg
        def get(kind, ext):
            for sl in dict.fromkeys([url_slug, slug]):
                try:
                    return _fetch(f"{BASE}/{folder}/{kind}/{sl}_{kind.lower()}.{ext}")
                except Exception:
                    pass
            try:  # plain icons
                return _fetch(f"{BASE}/{folder}/{kind}/{slug}_{kind.lower()}.{ext}")
            except Exception:  # skin-tone icons live under Default/
                return _fetch(f"{BASE}/{folder}/Default/{kind}/{slug}_{kind.lower()}_default.{ext}")
        if style == "3d":
            data = get("3D", "png")
            im = Image.open(io.BytesIO(data)).convert("RGBA")
        else:
            import cairosvg
            data = get("Flat", "svg")
            im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=data, output_width=size, output_height=size))).convert("RGBA")
        im = im.crop(im.getbbox())
        s = size / max(im.size)
        im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
        im.save(path)
    return Image.open(path).convert("RGBA")
