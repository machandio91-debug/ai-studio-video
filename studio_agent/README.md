# Studio Agent: do YouTube channels, bilkul free, khud-ba-khud

Yeh agent roz GitHub ke free computer par chalta hai aur **@explainerwithmr** aur **@ScaleScope-l3g** dono ko sambhalta hai.

```
roz 5:23 PM (PK)  ->  kaunsa channel due hai?  ->  naya topic (aapki queue ya AI ideas)
   -> original script (free GitHub Models AI)  ->  quality + safety check
   -> aawaz (Kokoro) + 2D animation + music + captions  ->  thumbnail, title, description, chapters, tags
   -> sahi channel check  ->  YouTube par PRIVATE upload  ->  yaad rakhta hai (state/)
```

Aap ka kaam sirf yeh hai: YouTube Studio mein video ek baar dekhein, phir **Public** kar dein.

---

## Kharcha: zero

| Cheez | Free had |
|---|---|
| GitHub Actions (private repo) | 2,000 minute/mahina. Ek 7-min video ~40-60 min leti hai, hafte mein 4 videos ~1,000 min |
| GitHub Models (AI script) | Free, GitHub ke apne token se, koi API key nahi |
| YouTube Data API | Free, 10,000 units/din. Ek upload = 1,600, yani 6 uploads/din tak |
| Kokoro aawaz, animation, music | Open source, free |

## Pehle yeh 4 sachi baatein jaan lein

1. **Videos private upload hongi.** Google ka naya (unverified) project API se videos sirf private daal sakta hai. Yeh hamare liye achha hai: har video aap dekh kar khud Public karenge. Spam se bachne ka sab se achha tareeqa yahi hai. Baad mein automatic public chahiye ho to Google ka "YouTube API audit" form bhar sakte hain.
2. **Consent screen ko "In production" karna zaroori hai,** warna token 7 din mein expire ho jata hai (Step 3).
3. **Custom thumbnail** sirf phone-verified channel par lagta hai. YouTube Studio → Settings → Channel → Feature eligibility → phone verify.
4. **Video quality:** agent apne bane bane 2D animation templates use karta hai. Yeh un videos se simple hain jo maine aapke liye haath se banai thi, lekin roz bina kharche ke ban jati hain.

---

## Setup (ek dafa, ~30 minute)

### Step 1: GitHub
1. Yeh code jis repo mein hai (`ai-studio-video`, private), us mein branch `video-pipeline-setup` ko **main** mein merge karein. Schedule sirf main branch se chalta hai.
2. Repo → **Settings → Actions → General** → neeche **Workflow permissions** → **Read and write permissions** → Save.

### Step 2: Google Cloud project (free)
1. https://console.cloud.google.com kholein (koi bhi Gmail, misal machandio91).
2. Upar **Select project → New project** → naam `studio-agent` → Create.
3. **APIs & Services → Library** → "YouTube Data API v3" dhoondein → **Enable**.

### Step 3: OAuth consent screen
1. **APIs & Services → OAuth consent screen** (ya "Google Auth Platform") → **External** → Create.
2. App name: `Studio Agent`, support email: apna email, developer email: apna email → Save.
3. **Audience / Test users** mein dono Gmail add karein: @explainerwithmr wala aur @ScaleScope-l3g wala.
4. Phir **Publish app → In production** dabayein. Verification ki zaroorat nahi, kyunke yeh sirf aap khud use karenge.

### Step 4: OAuth client + refresh tokens
1. **APIs & Services → Credentials → Create credentials → OAuth client ID**
2. Type: **Web application**, naam: `studio-agent`
3. **Authorized redirect URIs** mein dono daalein:
   - `https://developers.google.com/oauthplayground`
   - `http://localhost:8765`
4. Create. **Client ID** aur **Client secret** copy kar lein.

**4B: refresh token (phone par bhi ho jata hai). Har channel ke liye ek dafa:**
1. https://developers.google.com/oauthplayground kholein.
2. Upar daayein **⚙ (gear)** → **Use your own OAuth credentials** ✓ → Client ID aur Secret paste karein.
3. Baayein neeche "Input your own scopes" mein yeh paste karein:
   `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly`
4. **Authorize APIs** → **@explainerwithmr wala Gmail** chunein → channel list aaye to **explainerwithmr** chunein.
   "Google hasn't verified this app" aaye to **Advanced → Go to Studio Agent (unsafe)** → Allow (yeh aap ki apni app hai).
5. **Exchange authorization code for tokens** → **Refresh token** copy karein. Yeh explainerwithmr ka token hai.
6. Ab **incognito/private window** mein yahi steps dobara, is baar **@ScaleScope-l3g wala Gmail** aur channel. Yeh ScaleScope ka token hai.

(PC hai to: `python studio_agent/get_refresh_token.py --client-id ... --client-secret ...` bhi chalta hai.)

### Step 5: GitHub Secrets
Repo → **Settings → Secrets and variables → Actions → New repository secret**, yeh 4 banayein:

| Name | Value |
|---|---|
| `YT_CLIENT_ID` | Step 4 ka Client ID |
| `YT_CLIENT_SECRET` | Step 4 ka Client secret |
| `YT_REFRESH_TOKEN_EXPLAINERWITHMR` | explainerwithmr ka refresh token |
| `YT_REFRESH_TOKEN_SCALESCOPE` | ScaleScope ka refresh token |

Yeh secrets kabhi chat ya kisi file mein paste na karein, sirf GitHub Secrets mein.

### Step 6: pehla test
1. Repo → **Actions → Studio Agent → Run workflow**
2. channel: `explainerwithmr`, **dry_run ✓** → Run.
3. ~40-60 min baad run khol kar neeche **Artifacts → studio-agent-output** download karein. Video, thumbnail aur YouTube info dekh lein.
4. Pasand aaye to dobara Run karein, is baar **dry_run khali**. Phir YouTube Studio mein video **Private** mein aa jayegi.

---

## Roz ka istemal

- **Schedule** (`channels.json` mein badal sakte hain):
  - explainerwithmr: Tuesday + Friday
  - ScaleScope: Wednesday + Saturday
  - har channel max 2 videos/hafta, 2 din ka gap
- **Apne topics:** `queue/explainerwithmr.txt` ya `queue/scalescope.txt` mein ek line ek topic. Agent pehle inhein use karta hai, warna khud naye topic dhoondta hai.
- **Kisi din apna topic:** Actions → Run workflow → topic box mein likh dein.
- **Har video ke baad:** YouTube Studio mein dekhein → facts check karein → Public karein.
- **Status:** har run ke page par "Status" table dikhta hai: kaunsa channel due hai aur last video kya thi.

## Safety (pichhle channel band hone se seekha hua)

- Upload se pehle agent check karta hai ke token **sahi channel** ka hai. Ghalat ho to kuch upload nahi hota.
- Dono channels par kabhi **ek jaisa topic** nahi jata (pichhle topics se milte jhulte topic reject).
- Clickbait title words reject, description se links hata deta hai, finance video mein disclaimer lagata hai.
- Har upload par YouTube ka **AI content** label on, aur video private.
- Hafte ka cap aur gap, taake channel "spam" na lage.

## Masle

| Error | Hal |
|---|---|
| `token refresh failed` | Step 3 mein app "In production" hai? Phir Step 4B se naya token banayein aur secret update karein |
| `WRONG CHANNEL` | Us channel ka token ghalat Gmail/channel se bana. Step 4B dobara, sahi channel chun kar |
| `thumbnail not set` | Channel phone verify karein. Video theek upload ho chuki hai |
| `No channel is due today` | Normal baat hai. Aaj kisi channel ka din nahi |
| GitHub Models rate limit | Agent khud intezaar kar ke dobara try karta hai |

## Files

| File | Kaam |
|---|---|
| `agent.py` | dimagh: schedule, topic, script, checks, render, upload, yaad |
| `youtube.py` | YouTube upload + sahi channel check |
| `thumbnail.py` | thumbnail banata hai |
| `channels.json` | dono channels ki settings |
| `queue/*.txt` | aapke topics |
| `state/*.json` | agent ki yaad (kaunsi video kab gayi) |
| `get_refresh_token.py` | PC par token nikalne ka helper |
| `test_agent.py` | tests: `python studio_agent/test_agent.py` |
| `../.github/workflows/studio-agent.yml` | roz chalane wala schedule |
