# OmniRoute: script likhne ke liye free AI gateway (optional)

Repo: https://github.com/cheaper-inference/OmniRoute (MIT, commercial use theek hai)

**Kya hai:** ek chhota server jo aapke apne AI accounts/keys (Gemini, Groq, OpenRouter free models waghera) ko jor kar
ek hi OpenAI jaisa endpoint deta hai. Ek provider ki limit khatam ho to `auto` model doosre par chala jata hai.
Hamara system isay sirf **script likhne** ke liye use karta hai (video/aawaz nahi).

**Zaroori nahi hai.** Bina iske system Google Gemini (free key) se chalta hai. OmniRoute fail ho to khud Gemini/Groq par aa jata hai.

## 1. OmniRoute chalayein (PC par, phone par nahi)
```bash
npm install -g omniroute
```
```bash
omniroute
```
Browser mein `http://localhost:20128` khulega → **Providers** mein apne free accounts/keys jorein → **API Keys** mein ek key banayein.
Har provider ki terms (ToS) khud check karein; dashboard jinhein "avoid" kehta hai unhein mat jorein.

## 2. Local istemal (isi PC par)
```bash
export OMNIROUTE_BASE_URL=http://localhost:20128/v1
```
```bash
python studio_agent/agent.py run --channel scalescope --llm omniroute --dry-run
```
Key `OMNIROUTE_API_KEY` env mein rakhein (terminal mein `export`, chat mein kabhi paste na karein).

## 3. GitHub Actions (daily agent) ke saath
GitHub ke server aapke PC ka `localhost` nahi dekh sakte. OmniRoute ko public URL chahiye
(misal: free Cloudflare Tunnel `cloudflared tunnel --url http://localhost:20128`, ya koi VPS/docker `diegosouzapw/omniroute`).
Phir repo → Settings → Secrets and variables → Actions → New secret:
- `OMNIROUTE_BASE_URL` = `https://<aapka-url>/v1`
- `OMNIROUTE_API_KEY` = dashboard wali key

Secret lagate hi workflow khud `omniroute` use karega; PC band ho to Gemini/Groq par chala jayega.

## Settings
| Env | Default | Kaam |
|---|---|---|
| `OMNIROUTE_BASE_URL` | (khali = band) | server ka pata, `/v1` ke saath ya baghair |
| `OMNIROUTE_API_KEY` | | dashboard ki key |
| `OMNIROUTE_MODEL` | `auto` | koi khaas model, misal `gemini/gemini-2.5-flash` |
| `LLM_BACKEND` | `auto` (OmniRoute → Gemini → Groq → Ollama, jis ki key ho) | `auto` / `omniroute` / `gemini` / `groq` / `ollama` |
