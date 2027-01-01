import json
tl = json.load(open('timeline.json')); F = '../../ready/speed10_long/'
ts = lambda s: f'{int(s // 60)}:{int(s % 60):02d}'
ch = '\n'.join(f"{ts(s['start'] if i else 0)} {s['title']}" for i, s in enumerate(tl)); open(F + 'chapters.txt', 'w').write(ch + '\n')
desc = f"""What if you went 10x faster every minute, from walking all the way to the speed of light? You start at 5 km/h, and nine minutes later the universe says no.

On the way you pass Usain Bolt, a bullet train, Apollo 10 and the Moon. One of the nine minutes kills you, and it isn't the fastest one. You'll also find out why you have been moving at more than a million km/h your whole life.

Chapters
{ch}

Sources
- World Athletics: Usain Bolt, top speed in the 2009 100 m final (Berlin)
- FAI: speed skydiving world record, Marco Hepp, 2022 (529 km/h)
- NASA / Edwards AFB: X-15 flight by Pete Knight, October 1967
- Aviation Safety Network: SR-71 breakup, 25 January 1966 (Bill Weaver, Jim Zwayer)
- NASA: Apollo 10 (39,897 km/h), Parker Solar Probe (692,000 km/h, December 2024)
- Smithsonian / US Air Force: John Stapp, rocket sled, December 1954
- Koposov et al. 2019: the star S5-HVS1, thrown out by the Milky Way's black hole
- Edelstein & Edelstein 2012, Natural Science: hydrogen and near-light-speed ships
- Bussard 1960; Schattschneider & Jackson 2022, Acta Astronautica: the ramjet and its magnetic trap
- Brookhaven / Fermilab: Muon g-2 (muons at 99.94% of light speed)
Wind load, air temperature, g-force, travel times, dust energy and time dilation are our own rounded calculations. The suit is imaginary.

Narration: the creator's own voice, AI-cloned. Animation made with code.

#speedoflight #space #physics"""
info = {
 "channel": "explainerwithmr", "title": "What If You Went 10x Faster Every Minute?", "description": desc,
 "tags": ["speed of light", "what if you went 10x faster every minute", "what if you traveled at the speed of light", "how fast can a human go", "fastest speed in the universe", "time dilation explained", "g force on the human body", "light speed travel", "parker solar probe speed", "bussard ramjet", "what if space"],
 "search": "speed of light", "playlist": "Your Body in Extreme Places", "timeline": "remotion/public/speed10_long/timeline.json",
 "ai_disclosure": True, "publish_at": "2027-01-24T17:00:00Z", "cta": "Subscribe, and mind your speed.",
 "hook": {"line": "In nine minutes, you hit the speed of light.", "next": "Right now, you're walking at five kilometers an hour.", "subject": "minute",
  "first_picture": "a person in a yellow suit with a long red scarf flies into a tunnel of rainbow star streaks",
  "others": ["You're at half the speed of light, and every star just turned blue.", "You have four minutes to live, and you're only walking."],
  "second_picture": {"at": 3.5, "what": "hard cut back to an ordinary street: the same person just walking, 5 KM/H"}},
 "variety": {"structure": "ladder", "ending": "a or b", "look": "rainbow scratch art: black board scratched open to show fire, ice and rainbow colours, one flat yellow runner with a red scarf"},
 "gate": {"click": "PASS: 41 characters, the whole game is clear in one line and nobody has seen the end of it", "cover": "PASS: huge shocked face in a yellow suit flying into rainbow streaks, MINUTE ? KILLS YOU reads well at phone size", "opening": "PASS: frame 0 is the runner already flying into the star tunnel, hard cut to a slow walk on the street at 3.5 seconds", "promise": "PASS: all nine minutes happen in order with a live speedometer, each one really ten times faster until light speed stops it", "payoff": "PASS: the killer is the acceleration in minute four, then your own 1.3 million km/h, then light speed as the wall, each answered out loud", "only us": "PASS: own scratch board drawings, own cloned voice, own numbers such as 51,000 km from home after six minutes"},
 "strategy": {"passes": ["you", "extreme", "picture", "science", "demand"], "proof": "https://www.youtube.com/watch?v=gpLC_ELulyg"},
 "video_id": "haSawK8unhE",
}
json.dump(info, open(F + 'info.json', 'w'), indent=1, ensure_ascii=False); print(ch, len(desc), len(','.join(info['tags'])))
