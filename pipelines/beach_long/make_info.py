import json
tl = json.load(open('timeline.json')); F = '../../ready/beach_long/'
ts = lambda s: f'{int(s // 60)}:{int(s % 60):02d}'
ch = '\n'.join(f"{ts(s['start'] if i else 0)} {s['title']}" for i, s in enumerate(tl)); open(F + 'chapters.txt', 'w').write(ch + '\n')
desc = f"""What is the future of Earth if you never leave your beach chair? You sit down for one sunset and stay for a billion years, with the sea, the air and one crab beside you. Only one of them is still there at the end.

On the way the sea leaves and comes back, your stars drift apart, an entire civilization becomes one thin grey line, and the last total eclipse goes dark right above you.

Chapters
{ch}

Sources
- Ozaki & Reinhard 2021, Nature Geoscience: how long Earth's oxygen lasts (about 400,000 model runs, 1.08 billion years on average)
- Leconte 2013, Nature; Wolf & Toon 2014, Geophysical Research Letters: when the oceans are lost (the two versions)
- Farnsworth 2023, Nature Geoscience: the next supercontinent, heat and livable land
- NASA (R. Vondrak, 2017): the last total solar eclipse, about 600 million years from now
- NASA (J. O'Donoghue, 2018): Saturn's rings are disappearing
- Berski & Dybczynski 2016; de la Fuente Marcos 2022: the star Gliese 710 passing in about 1.3 million years
- Ganopolski 2016, Nature: the next ice age and our carbon dioxide
- IPCC AR6; USGS: sea level after 1,000 years, and in the last ice age
- Schmidt & Frank 2019: what our civilization leaves in the rock
- Wolfe et al. 2021, BioEssays: crab shapes evolved at least five times
All dates are estimates, and some are still debated. The number of crab generations is our own rough calculation. The chair is imaginary.

Narration: the creator's own voice, AI-cloned. Animation made with code.

#futureofearth #space #science"""
info = {
 "channel": "explainerwithmr", "title": "You Sit on a Beach for 1 Billion Years", "description": desc,
 "tags": ["future of earth", "earth in 1 billion years", "earth in the future", "what will happen to earth", "what if scenario", "last total solar eclipse", "next supercontinent", "gliese 710", "end of oxygen on earth", "saturn rings disappearing", "deep time"],
 "search": "future of earth", "playlist": "What If Earth Changed?", "timeline": "remotion/public/beach_long/timeline.json",
 "ai_disclosure": True, "publish_at": "2027-01-03T17:00:00Z", "cta": "Subscribe, and I'll save you a chair.",
 "hook": {"line": "You've been sitting in this chair for a billion years.", "next": "But you only sat down for the sunset.", "subject": "billion",
  "first_picture": "a bored person with a pile of sand on the hat, camera flies back to show a giant pale sun and a steaming white sea",
  "others": ["Your feet were wet when you sat down. Now the sea is gone.", "Three things sit next to you on this beach. Only one will stay."],
  "second_picture": {"at": 3.7, "what": "hard cut back to day one: an ordinary pink sunset, a smile, a drink and a little crab"}},
 "variety": {"structure": "viewer test", "ending": "subscribe line", "look": "coloured sand picture in a wooden tray: flat poured sand shapes with grain, one beach chair, and a glass bottle that gets a new sand layer per age"},
 "gate": {"click": "PASS: 38 characters, a silly calm picture with an impossible number, you want to know what the beach looks like at the end", "cover": "PASS: bored face with sand piled on the hat, huge sun and crab, STILL SITTING HERE reads at phone size and does not repeat the title", "opening": "PASS: frame 0 is the bored face close up, the camera flies back to the giant pale sun and steam, hard cut to the pink day-one sunset at 3.7 seconds", "promise": "PASS: ten ages on one beach up to one billion years with a year counter and a bottle that gets one layer per age", "payoff": "PASS: the card game is answered out loud, the crab goes first, then the good air, the sea is last if version two is right, and the first sunset was the best one", "only us": "PASS: own coloured sand drawings, own cloned voice, own idea of one chair that never moves and a sand bottle as the scoreboard"},
 "strategy": {"passes": ["you", "extreme", "picture", "science", "demand"], "proof": "https://www.youtube.com/watch?v=_lu85gSD39k"},
 "video_id": "Mhsvv68sJtw",
}
json.dump(info, open(F + 'info.json', 'w'), indent=1, ensure_ascii=False); print(ch, len(desc), len(','.join(info['tags'])))
