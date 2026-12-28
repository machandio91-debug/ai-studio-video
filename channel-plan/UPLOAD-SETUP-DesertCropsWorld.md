# Desert Crops World: upload setup (bilkul shuru se, aasaan)

Ye kaam **sirf ek dafa** karna hai. Iske baad har video Claude khud private upload karega.
Computer par karen. Har step ke baad agla step karen.

> ⚠️ Secret aur token kabhi chat mein na bhejen. Sirf Google aur GitHub ke boxes mein paste karen.

---

## Hissa A: naya Client secret banana (Google)

1. Ye link kholen: https://console.cloud.google.com/apis/credentials?project=studio-agent-516519
2. **OAuth 2.0 Client IDs** mein **studio-agent** (neela naam) par click karen.
3. Page neeche scroll karen, jab tak **Authorized redirect URIs** na aa jaye.
   - Wahan ye link hona chahiye: `https://developers.google.com/oauthplayground`
   - Nahi hai? **+ Add URI** dabayen, link paste karen, sab se neeche **Save** dabayen.
4. Daayein taraf **Client secret** ke 2 dabbe hain (`****rdK8` aur `****40Ck`).
   - Neeche wale (`****40Ck`) mein **Disable** dabayen, phir 🗑️ dabayen, phir confirm karen.
5. Ab **+ Add secret** dabayen. Naya secret **poora** nazar aayega.
   - Foran copy karen aur **Notepad** mein paste karke rakh len. Ye dobara poora nazar nahi aata.
6. Isi page par daayein **Client ID** bhi copy karke Notepad mein rakh len
   (`605206393270-....apps.googleusercontent.com`).

## Hissa B: GitHub mein naya secret update karna

1. Ye link kholen: https://github.com/machandio91-debug/ai-studio-video/settings/secrets/actions
2. **YT_CLIENT_SECRET** ki line mein ✏️ (pencil) dabayen.
3. Purana mita kar Notepad wala **naya secret** paste karen, phir **Update secret** dabayen.

(Is se explainerwithmr aur ScaleScope par koi asar nahi parta. Wo chalte rahenge.)

## Hissa C: Refresh token banana (Playground)

1. Ye link kholen: https://developers.google.com/oauthplayground
2. Upar daayein **⚙️** (gear) dabayen.
   - **Use your own OAuth credentials** par ✔ lagayen.
   - **OAuth Client ID** mein Notepad wala Client ID paste karen.
   - **OAuth Client secret** mein Notepad wala naya secret paste karen.
   - **Access type** = Offline rehne den, phir **Close** dabayen.
3. Baayein **Step 1** ke neeche wale khaali box mein ye paste karen:
   ```
   https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly
   ```
   Phir keyboard se ek **space** dabayen. Isse button active ho jata hai.
4. **Authorize APIs** (neela button) dabayen.
5. Google login khulega:
   - **Desert Crops World wala Gmail** chunen.
   - Channel list aaye to **Desert Crops World** chunen.
   - "Google hasn't verified this app" aaye to **Advanced** → **Go to studio-agent (unsafe)** → **Continue / Allow** dabayen.
6. Wapas Playground mein **Step 2** khulega. **Exchange authorization code for tokens** dabayen.
7. **Refresh token** wale box mein `1//` se shuru hone wala lamba code hoga. Use copy karen.
   - `ya29.` wala **Access token** nahi chahiye.

## Hissa D: GitHub mein token lagana

1. Ye link kholen: https://github.com/machandio91-debug/ai-studio-video/settings/secrets/actions/new
2. **Name** mein bilkul ye likhen: `YT_REFRESH_TOKEN_DESERTCROPSWORLD`
3. **Secret** mein `1//` wala refresh token paste karen.
4. **Add secret** dabayen.

## Hissa E: Claude ko batana

Chat mein sirf **"laga diya"** likhen. Claude ye karega:
- #1 Dates aur #2 Cactus ko **private** upload karega.
- Upload se pehle channel ID check karega (`UCEUVs65OLNVwxOvy8XppXbA`).

---

### Agar error aaye

| Error | Kya karen |
|---|---|
| `redirect_uri_mismatch` | Hissa A step 3 karen, 5 minute ruk kar dobara try karen |
| `invalid_client` | Secret ghalat paste hua. Hissa A step 5 se naya secret banayen |
| `invalid_grant` | Hissa C step 4 se dobara karen, aur **Exchange** foran dabayen |
| Refresh token khaali | ⚙️ mein Access type = **Offline** karen, phir Hissa C dobara karen |
| Upload par `WRONG CHANNEL` | Login mein ghalat channel chuna gaya. Hissa C incognito (Ctrl+Shift+N) mein dobara karen |

---

## Roz wali khud-kaar video: Kaggle jorna (ek dafa)

Workflow: `.github/workflows/desert-daily.yml`. Ye roz 5:43 AM PKT chalta hai, 5 Dec 2026 se.
Scripts `desert_daily/jobs.json` se aate hain.

**K1:** https://www.kaggle.com → Sign in with Google.
Phir https://www.kaggle.com/settings → **Phone Verification** → Verify. Iske baghair free GPU nahi milta.

**K2:** Wahi settings page → **API** hissa:
- **Create New Token** dabayen. Is se ek token (`KGAT_...`) milega.
- Ya **Create Legacy API Key** dabayen. Is se `kaggle.json` download hogi.

**K3:** GitHub Secrets mein daalen: https://github.com/machandio91-debug/ai-studio-video/settings/secrets/actions/new
- `KAGGLE_USERNAME` = aap ka Kaggle username (profile URL mein likha hota hai)
- Naya token mila ho: `KAGGLE_API_TOKEN` = `KGAT_...` wala token
- Legacy key mili ho: `KAGGLE_KEY` = `kaggle.json` ke andar `"key"` wali value

**K4:** Claude ko "kaggle laga diya" likhen. Claude ek test video bana kar dikhayega (dry run, upload nahi hogi).
