# Cyber safety channel brand: Shieldy

The original mascot is a round shield-robot (`shieldy.js`, with moods `calm` and `alarm`). Palette: midnight blue + teal, red = danger, green = safe.

```bash
mkdir -p fonts && cp ../../night_studio/anim2d/Montserrat.ttf fonts/   # or any Montserrat (OFL) copy
node make_brand.js "ChannelName" "Spot scams. Stay safe."
```
This writes `logo.png` (800x800, profile picture) and `banner.png` (2560x1440; the text stays inside YouTube's safe area).
`banner_example.png` is a preview with an example name.
