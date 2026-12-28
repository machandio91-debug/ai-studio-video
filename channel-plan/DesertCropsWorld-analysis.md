# Desert Crops World (@DesertCropsWorld): Channel Analysis & Video Plan

_Analysis ki tareekh: 28 Nov 2026 (vidIQ public data)_

> Jab bhi nayi video banani ho, isi file se idea uthao. Banne ke baad "Video Log" mein tick laga do.

## 0. Naya setup (3 Dec 2026 se, sirf yehi use karo)

Purana tareeqa (Studio Agent ka khud-ba-khud video, ya photo zoom) is channel ke liye **band** hai.
`channels.json` mein `desertcropsworld` = `enabled: false`, yaani agent is channel par kuch nahi banata.

**Banana (har Short):**
1. Idea: neeche calendar (6b) se agla.
2. Script: `channel-plan/scripts/NN-naam.md`, 7 lines, ~35 sec, 3 hisse × 12 sec.
3. Awaaz: Kokoro `am_michael`, speed 0.95 → `videos/NN-naam/vo/line1-7.wav`.
4. Asli harkat wale clips: Canva create-video (engine h3max, 9:16, 12 sec × 3). Wohi fictional kisan har dafa: grey turban, safed daarhi, beige kurta.
   Limit khatam ho jaye to: Kling / Meta AI app ke clips user bhejta hai.
5. Jorna: ffmpeg (clips + VO + text + asli ambience, loudnorm -14) → `videos/NN-naam/final.mp4`.
6. Frames check karo, phir `ready/desert-NN-naam/` mein `video.mp4` + `info.json` (`channel: desertcropsworld`, `ai_disclosure: true`).

**Upload (private):**
- GitHub → Actions → **Upload Ready Video** → folder = `desert-NN-naam` → pehle dry run, phir asal.
- Ye secret chahiye: `YT_REFRESH_TOKEN_DESERTCROPSWORLD`. Channel ID `UCEUVs65OLNVwxOvy8XppXbA` se match na ho to upload khud ruk jata hai.
- Optional: `info.json` mein `"publish_at": "2026-12-04T15:00:00Z"` (8 PM PKT). Video private rehti hai aur YouTube khud us waqt publish kar deta hai.
  Default: bina publish_at, user khud dekh kar publish karta hai.
- Upload ke baad YouTube Studio mein "Altered or synthetic content" = Yes check karo.

---

## 1. Channel ki halat (28 Nov 2026)

| Cheez | Number |
|---|---|
| Channel bana | 26 Oct 2026 |
| Subscribers | 11 |
| Total views | 4,688 |
| Videos | ~19 Shorts, 0 long |
| Length | Zyada tar 11 second |
| Like rate | ~1% |
| Comments | 2 |

**Top videos:**
1. How Is This Rare Fruit Thriving in Burning Sand? — 1,314
2. This Tiny Seed Can Grow Into a Giant Tree! — 1,304
3. How Is Fresh Fruit Growing in Desert Sand? — 869
4. How Did This Fruit Grow in the Desert?! — 705

**Flop:** Cherries (9), Peanuts (13), Blue fruit (15), Chili (19), Volcano snake fruit (21), Flower (12)

**Signal:** 17 se 19 Nov wali videos chalin, 20 se 24 Nov wali 12 se 40 views par ruk gayin (sirf Dragon Fruit 181).

---

## 2. Galtiyan

1. Titles hadd se zyada clickbait hain ("THIS Happened 😱🤯"). Sade sawal wale titles chale.
2. Niche bikhra hua hai (bamboo, cloves, volcano desert ke topic nahi hain).
3. Na-mumkin claims (Sahara mein dragon fruit, desert mein cherries) se viewer bharosa nahi karta.
4. AI video par "Altered or synthetic content" label nahi laga. YouTube ki "inauthentic content" policy ka khatra hai.
5. 11 second mein koi kahani, payoff ya fact nahi.
6. Comment ke liye koi sawal nahi poocha jata.
7. Hashtag (#Short / #shorts) aur title formatting mein be-tarteebi.
8. Upload ka waqt badalta raha.
9. Channel ki country aur language set nahi hai (Studio → Settings → Channel).

---

## 3. Kya karo / kya mat karo

| ✅ Karo | ❌ Mat karo |
|---|---|
| Sirf desert ki fasalen: khajoor, prickly pear, anaar, anjeer, jojoba, bair, tarbooz, kharbooza | Off-topic (bamboo, cloves, volcano) |
| Sada sawal wala title | "THIS Happened 😱🤯 You Won't Believe!!" |
| Process dikhao: todna, kaatna, andar se kholna | Sirf ek khara hua shot |
| 12 se 25 second, loop end | 1 minute ki slow video |
| Ek sacha fact on-screen | Jhoote claims |
| End par comment ka sawal | Bina sawal ke khatam |
| AI label lagao, realism barhao | Ek hi prompt se 10 ek jaisi videos |
| Roz 15:00 UTC (Pakistan 8 PM) | Waqt badalna |
| Har 4 se 5 Shorts par ek 3 se 6 min ki long video | Sirf Shorts |

---

## 4. Niche mein kya chal raha hai

| Video | Views | Format |
|---|---|---|
| Prickly Pear Harvesting Reveals Sweet Golden Cactus Fruits | 6.6M | 5 second harvesting |
| Fresh Red Dates Harvest | 574K | 11 second, sada title |
| They Don't Pick Dates… So How Do Farmers Harvest Them? | 345K | Curiosity sawal |
| He Found Two Cactuses With Completely Different Fruits! | 157K | Muqabla / reveal |
| Splitting Cactus Fruit with a Knife | 44K | Satisfying cut |

**Keywords:** "desert farming" ~172K searches har mahine, competition 27/100, Pakistan top market mein. "desert agriculture" ~35K.

---

## 5. Video ideas (status ke saath)

| # | Status | Title | Kya dikhana hai | On-screen text |
|---|---|---|---|---|
| 1 | ⬜ | How Do Farmers Harvest Dates in the Desert? 🌴 | Khajoor ke darakht par charh kar guchha kaatna | "1 tree = 100 kg dates" |
| 2 | ⬜ | Cutting Open a Desert Cactus Fruit 🌵 | Prickly pear saaf karna, kaatna, lal andar | "Taste: watermelon + kiwi" |
| 3 | ⬜ | How Is Watermelon Growing in Pure Sand? 🍉 | Drip pipe, tarbooz, kaat kar dikhana | "Drip irrigation saves 70% water" |
| 4 | ⬜ | Why Do Desert Farms Look Like Circles? | Drone shot, gol khet, neeche aana | "Center-pivot irrigation" |
| 5 | ⬜ | Pomegranate Harvest in 50°C Heat | Anaar todna, kaatna, daane | "Desert anaar = more sweet" |
| 6 | ⬜ | Fig Harvest From a Desert Tree | Anjeer todna, aadha kaatna | "Fig trees need very little water" |
| 7 | ⬜ | Before vs After: Sand to Green Farm | 3 frame: banjar se hara | "Thal Desert, Pakistan" |
| 8 | ⬜ | Two Desert Fruits, Which Would You Eat? | Bair vs khajoor | "Comment 1 or 2 👇" |
| 9 | ⬜ | Melon Harvest in the Desert 🍈 | Kharbooze ki line, todna, kaatna | "Cholistan melon season" |
| 10 | ⬜ | How Jojoba Oil Comes From a Desert Plant | Beej se tel tak | "Grows with almost no water" |
| L1 | ⬜ | (Long) How Pakistan's Thal & Cholistan Desert Is Becoming Farmland | 4 se 6 min, facts, voice-over | — |

---

## 6. Har video ka template

**Title:** 60 characters se kam, sirf ek emoji.

**Description:**
```
<Ek line ka fact>
Have you ever tasted <fruit>? Comment below 👇

#shorts #desertfarming #<fruit> #harvesting #agriculture
```

**Dhaancha (15 se 20 second):**
- 0 se 2 second: hook, seedha action
- 2 se 12 second: process
- 12 se 17 second: payoff aur fact ka text
- Aakhri frame pehle frame jaisa ho (loop)

**Upload checklist:**
- [ ] AI label: "Altered or synthetic content" = Yes
- [ ] 15:00 UTC par upload
- [ ] Title mein keyword (desert / farming / harvest)
- [ ] End par comment ka sawal

**AI prompt example (Idea #1):**
> Realistic handheld vertical 9:16 video, a farmer climbs a tall date palm in a sunny desert farm, cuts a heavy cluster of golden-brown dates with a sickle, cluster falls into a basket below, close-up of shiny fresh dates, warm golden sunlight, sand dunes in background, natural documentary style, no text.

---

## 6b. Daily Shorts calendar (roz 1 Short, 8 PM PKT)

| Tareekh | Video | Status |
|---|---|---|
| 30 Nov | #1 Dates Harvest | ✅ Bani hui (final-v3) |
| 1 Dec | #2 Cutting Open a Desert Cactus Fruit | ✅ Bani hui (3 Dec) |
| 2 Dec | #3 Watermelon Growing in Pure Sand | ⬜ |
| 3 Dec | #4 Why Desert Farms Look Like Circles | ⬜ |
| 4 Dec | #5 Pomegranate Harvest in 50°C Heat | ⬜ |
| 5 Dec | #6 Fig Harvest From a Desert Tree | ⬜ |
| 6 Dec | #7 Before vs After: Sand to Green Farm + **Long L1** | ⬜ |
| 7 Dec | #8 Two Desert Fruits, Which Would You Eat? | ⬜ |
| 8 Dec | #9 Melon Harvest in the Desert | ⬜ |
| 9 Dec | #10 How Jojoba Oil Comes From a Desert Plant | ⬜ |
| 10 Dec | Naye 10 ideas (analytics dekh kar) | ⬜ |

**Kaam ka tareeqa:** ek din pehle video banao (ek sitting mein 2-3 videos bana lo), YouTube par Schedule karo 8 PM.
Har video: script + Canva AI clips (asli harkat) + Kokoro voice-over + text → final MP4 + title/description.

---

## 7. Channel setup checklist

- [x] Volcano snake fruit aur bamboo paper wali videos private kar di gayin
- [ ] Settings → Channel → Basic info: Country = Pakistan
- [ ] Settings → Channel → Basic info: Keywords (neeche wali line)
- [ ] Settings → Channel → Advanced: "No, it's not made for kids"
- [ ] Settings → Channel → Feature eligibility: phone verify
- [ ] Settings → Upload defaults: category, language, description template, tags
- [ ] Customization → Profile → Description (neeche wala text)
- [ ] Customization → Branding: logo (800x800), banner (2560x1440, text 1546x423 ke beech)
- [ ] Customization → Layout: Shorts aur Popular sections
- [ ] 2 playlists: "Desert Fruit Harvest", "Desert Farming Technology"
- [ ] Purani AI videos par "Altered or synthetic content" = Yes
- [ ] Clickbait wale purane titles theek karne hain

**Channel keywords:**
```
desert farming, desert agriculture, desert crops, desert fruits, harvesting, dates harvest, cactus fruit, farming in sand, drip irrigation, thal desert, cholistan
```

**Channel description:**
```
Welcome to Desert Crops World 🌵

Discover how fruits and crops grow in the world's driest deserts — dates, cactus fruit, pomegranates, figs, melons and more. Short, satisfying harvest videos and simple facts about desert farming, drip irrigation and turning sand into green farms.

New Shorts every day at 8 PM (Pakistan time).
Subscribe and tell us in the comments which desert fruit we should show next! 👇

Note: Some videos use AI-generated visuals to illustrate desert farming.
```

---

## 8. Video Log

| Tareekh | Idea # | Title | Views (48 ghante) | Note |
|---|---|---|---|---|
| 3 Dec | 1 | How Do Farmers Harvest Dates in the Desert? 🌴 | | Private upload: studio.youtube.com/video/651JUpcfcEI |
| 3 Dec | 2 | Cutting Open a Desert Cactus Fruit 🌵 | | Private upload: studio.youtube.com/video/nJCczcFc4Dk |
