# Facebook version (Page 4) of our own Short pipelines/neon_short/textneck: same script, spoken Follow line at the end (docs/CTA.md).
exec(open("pipelines/neon_short/textneck/script.py").read())  # run tts.py from the repo root
SCENES = SCENES + [('cta', 'white', ["Follow for your next body myth, busted."])]
