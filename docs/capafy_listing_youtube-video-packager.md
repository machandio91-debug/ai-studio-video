# Capafy Agent Card: YouTube Video Packager

Copy each block into the matching field on the Capafy Agent Card page.
Mode: **Download**, price: **US$ 4.99 One-Time Purchase**.

---

## Agent Name
```
YouTube Video Packager
```

## Short Description
```
Turn any video topic or script into a ready-to-paste YouTube package: 10 ranked titles, thumbnail concepts, hook, description with chapters, tags, plus fact & policy checks.
```

## Category (pick the closest from Capafy's list)
Marketing / Content Creation (or "Social Media" if that is in the list)

## Tags (pick the closest from Capafy's list)
YouTube, Content Creation, SEO, Copywriting, Marketing, Video

## Details
```
Give it a topic, a script, a transcript or a rough idea. You get back one complete YouTube upload package that you can paste straight into YouTube Studio, in the same order every time.

WHAT YOU GET
- 10 title options, ranked, each 60 characters or less, with the top 3 marked and a reason for the #1 pick
- 3 thumbnail concepts: 0-4 words of text (never repeating the title), one focus object, layout, colours, and why it pairs with the title
- A first-30-second hook, written as spoken lines with visual notes
- A retention outline: chapters every 45-90 seconds and 2-3 re-hook lines (or a beat sheet for Shorts)
- An SEO description: the first two lines written for humans, a short summary, chapters starting at 0:00, sources and disclosures
- 8-15 tags that describe this video only, plus 3 hashtags
- A pinned comment, an end-screen plan, a Shorts cut idea and an upload checklist

BUILT-IN CHECKS
- Fact check: every number or claim is marked verified, needs a source, or hedge it
- Policy check: title and thumbnail match the content, no misleading tags, no medical/financial/legal promises, disclosures for affiliate links and realistic AI visuals
- A validator script (Python, standard library only) checks title length, thumbnail text, tag count and length, hashtags and chapter timestamps

WORKS FOR
Long videos and Shorts, any niche (science, finance, tech, DIY, vlogs, education), any language. You can ask in Hinglish / Roman Urdu or any other language; titles and tags are written in your audience's language.

HONEST BY DESIGN
It packages for clicks and watch time without clickbait: every title must be true for the video, and nothing is copied from other creators.

SAMPLE
Input: "What if the Moon disappeared? Long science explainer, about 7 minutes, English audience."
Output (shortened):
- Titles: ★ What If the Moon Disappeared Tonight? / ★ Earth Without the Moon: What Changes First / ★ Why Losing the Moon Would Change Every Day ... (7 more)
- Thumbnail texts: "NO MORE TIDES?" / "1 HOUR LATER" / "EARTH WOBBLES"
- Hook: "Tonight, the Moon is gone. [empty night sky] In the first hour you wouldn't notice much... but by the end you'll see why life on Earth would never be the same."
- Chapters: 0:00 The Moon is gone / 1:10 The tides shrink / 2:40 Darker nights / 4:05 Earth starts to wobble / 6:00 Life adapts
- Tags: what if the moon disappeared, earth without the moon, moon and tides, earth axis tilt, science explainer, astronomy ...
- Fact check: "tides would shrink" - verified (NASA); "Earth's tilt would become unstable" - hedge it ("could", over very long timescales)

FAQ
Q: Does it need an API key?
A: No. It runs inside your own AI agent (Claude Code, Codex, OpenClaw and others). The included script uses only Python's standard library.

Q: Will it upload to my channel?
A: No. It writes the package; you review it and paste it into YouTube Studio yourself.

Q: Does it guarantee views?
A: No tool can. It applies proven packaging practice (clear promise, strong title + thumbnail pair, fast hook) and keeps you inside YouTube's rules.
```

## Support Email
Use your own support email (whatever you want buyers to write to).

## Data Sharing Declaration
- **AI Service Providers:** this skill makes no API calls of its own; it runs on the buyer's own agent and their own model. If the form insists on one entry, list the main provider your sample was made with (e.g. `api.anthropic.com`).
- **Other third-party services:** leave unchecked (none).

## Version Info
- Version number: `1.0.0`
- What's New: leave blank for the first publish.

## Files to upload (Download mode)
```
youtube-video-packager/
├── SKILL.md
├── references/title_patterns.md
└── scripts/check_package.py
```
No requirements.txt is needed (standard library only). No keys are inside.
