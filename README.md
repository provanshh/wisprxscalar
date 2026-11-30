<div align="center">

# 🩺 HelpMe

### Emergency medical help for India, one spoken sentence away.

**Speak in Hindi, English or Hinglish, even mid-panic. HelpMe works out what you meant, acts at once, and replies in your language.**

Built for **India Runs on Voice** (Scaler × Wispr) · Track: **Healthcare**
by **Vansh Singla**, Maharaja Agrasen Institute of Technology, Delhi

[![HelpMe demo video](https://img.youtube.com/vi/2SG1fdlW3Ck/hqdefault.jpg)](https://www.youtube.com/watch?v=2SG1fdlW3Ck)

</div>

## Submission links

| What | Link |
|---|---|
| 🚀 **Start here** (wakes the server, then opens the app) | **https://provanshh.github.io/wisprxscalar/** |
| 🌐 **Live demo** | **https://helpme-wisprxscalar.onrender.com** |
| ▶️ **Demo video** (2:44, YouTube) | https://www.youtube.com/watch?v=2SG1fdlW3Ck |
| 📄 **Pitch deck** (PDF, 20 pages) | [Google Drive](https://drive.google.com/file/d/1ajexPxpjDzD5pIAIZ54sdxdaATLk7qqV/view?usp=sharing) · [in this repo](docs/HelpMe-pitch-deck.pdf) |
| 💻 **Source code** | https://github.com/provanshh/wisprxscalar |
| 🎯 **Judges' page** | https://helpme-wisprxscalar.onrender.com/evaluation · [Wispr Flow tab](https://helpme-wisprxscalar.onrender.com/evaluation#wispr) |

---

## For judges: a 3-minute tour of the live app

> **Start at [provanshh.github.io/wisprxscalar](https://provanshh.github.io/wisprxscalar/).** The live demo runs on a free server that sleeps when idle. That page loads instantly, wakes the server, shows a live "waking up… ready ✓" status (usually 30–60 s), and then gives you the buttons and this same tour.

Use **Chrome or Edge**. Allow the **microphone** when asked; location is optional (it falls back to Rohini, Delhi). The `?demo=1` links skip the first-visit setup.

| # | Open | Do this |
|---|---|---|
| 1 | [**/evaluation**](https://helpme-wisprxscalar.onrender.com/evaluation) | Demo video with chapters, impact, diagrams; then the [**Wispr Flow** tab](https://helpme-wisprxscalar.onrender.com/evaluation#wispr) (time saved calculator) |
| 2 | [**SOS agent**](https://helpme-wisprxscalar.onrender.com/agent?demo=1) | Tap the mic and say *"Papa ko chest pain ho raha hai"*, or tap a suggestion. Ambulance, critical banner and first aid happen at once. |
| 3 | [**SOS agent**](https://helpme-wisprxscalar.onrender.com/agent?demo=1), again | Say *"B positive blood chahiye, um, do units, Saroj hospital mein, nahi nahi, AIIMS hospital"*. The chat shows **"Cleaned up · heard …"** and the hospital is AIIMS. |
| 4 | [**Hospitals**](https://helpme-wisprxscalar.onrender.com/hospitals?demo=1) / [**Pharmacy**](https://helpme-wisprxscalar.onrender.com/pharmacy?demo=1) | Ask by voice: *"मुझे पास का अस्पताल दिखाओ"* or *"Nearest pharmacy open now"* |
| 5 | [**Live map**](https://helpme-wisprxscalar.onrender.com/map?demo=1) | Real OpenStreetMap hospitals, pharmacies and blood banks; tap one for the route |
| 6 | [**WhatsApp demo**](https://helpme-wisprxscalar.onrender.com/whatsapp?demo=1) | Open in a second tab while making a blood request: donor accepts, start code, live location |

No mic? Type in the SOS agent chat or tap its suggestions; service pages have search and filters. No keys are set on the live server, so voice runs on the browser's own speech engine (the voice page says *"Wispr Flow API: key not set"*).

---

## Run it in one command

**Needs:** [Docker Desktop](https://docs.docker.com/get-docker/) (Docker Compose v2). **No `.env` file and no API keys needed.**

```bash
git clone https://github.com/provanshh/wisprxscalar.git
cd wisprxscalar
docker compose up --build
```

Open **http://localhost:8080** (first build takes a few minutes). Stop with `Ctrl+C`.

- One container serves the web app and the API on the same port; `GET /api/health` reports what is on.
- Voice uses the browser's own speech engine: use **Chrome or Edge** and allow the microphone. `localhost` and any HTTPS URL count as secure, so the mic works.
- Optional keys only add extras. When one is missing the app keeps working and says so, e.g. *"Wispr Flow API: key not set · browser speech engine in use"*.
- Port 8080 busy? `HOST_PORT=9090 docker compose up --build`.
- Optional keys: `cp .env.example .env`, fill in what you have, run `docker compose up --build` again. Every variable is listed in [`.env.example`](.env.example).

### Try these (say them, or tap a suggestion)

| Say this | What happens |
|---|---|
| "B positive blood chahiye, um, do units, Saroj hospital mein, nahi nahi, AIIMS hospital" | Clean-up drops "um" and applies the correction → B+ · 2 units · **AIIMS hospital** → blood banks + compatible donors. The chat shows what was heard. |
| "Papa ko chest pain ho raha hai" | Ambulance dispatched, **critical** banner, first aid spoken |
| "मुझे पास का अस्पताल दिखाओ" | Nearest hospital + route, Hindi reply |
| "Nearest pharmacy open now" | Pharmacy list + route, English reply |

Open `/whatsapp` in a second tab to watch the donor and family chats update live.

---

## Contents

1. [Problem and solution](#1-problem-and-solution)
2. [Features](#2-features)
3. [Panic-proof voice input](#3-panic-proof-voice-input)
4. [How Wispr Flow is used](#4-how-wispr-flow-is-used)
5. [Architecture and tech](#5-architecture-and-tech)
6. [Third-party services, keys and risks](#6-third-party-services-keys-and-risks)
7. [Environment variables](#7-environment-variables)
8. [Deploy a public link](#8-deploy-a-public-link)
9. [Local development and tests](#9-local-development-and-tests)
10. [Project structure and API](#10-project-structure-and-api)
11. [Security, privacy and honest limits](#11-security-privacy-and-honest-limits)
12. [What's new in this version](#12-whats-new-in-this-version)

---

## 1. Problem and solution

**Problem:** in an emergency every app asks you to type: in English, through forms, one app per need.

- **474** road-crash deaths a day in India (MoRTH 2023) · **~50,000** a year preventable with timely care (AIIMS-led committee)
- Only **20.6%** of patients reach hospital in the golden hour (Cureus 2025) · India needs **14.6M** blood units a year
- **~89%** of Indians don't speak English (Census 2011); panicked hands make typos

**Solution:** say one sentence. HelpMe cleans up the panicked speech, understands the language and the need, and **acts at once**: nearest ambulance and hospital alerted, blood banks and only *compatible* donors found, first aid read aloud, all in the caller's language. Free for citizens.

Market, business model, costs and go-to-market are in the [pitch deck](https://drive.google.com/file/d/1ajexPxpjDzD5pIAIZ54sdxdaATLk7qqV/view?usp=sharing).

---

## 2. Features

| Feature | What happens |
|---|---|
| **SOS agent** (`/agent`) | Voice chat + an agent that acts on the first sentence. 13 emergency types, critical banner, spoken first aid, hands-free. |
| **Blood** (`/blood`) | Blood group, units and hospital from one sentence → real blood banks (OpenStreetMap) → compatible donors alerted. |
| **Voice on every page** | Hospitals, Blood, Ambulance, Doctors, Pharmacy each listen; bigger requests are handed to the SOS agent pre-filled. |
| **Live map** (`/map`) | Real hospitals, pharmacies, blood banks and clinics; fastest route; open in Google Maps. |
| **WhatsApp alerts** (`/whatsapp`, demo) | Donor accepts → 4-digit start code → live location → verified. |
| **Donor sign-up** (`/donor/register`) | 5 steps (Aadhaar and selfie are samples only). |
| **Languages** | UI in English + Hindi; the agent detects Hindi, English or Hinglish and keeps replying in it. |
| **Judges' page** (`/evaluation`) | Demo video with chapters, impact, diagrams, and a **Wispr Flow** tab with time saved. |

---

## 3. Panic-proof voice input

People in an emergency say "um", repeat themselves and correct themselves. HelpMe applies Wispr Flow's idea, *write what they meant*, to every spoken request ([`src/services/voice/cleanup.ts`](src/services/voice/cleanup.ts), 20 tests):

| Heard | Agent reads |
|---|---|
| "…do units, Saroj hospital mein, nahi nahi, AIIMS hospital" | "…do units, AIIMS hospital mein" → hospital = **AIIMS** |
| "mujhe B positive nahi nahi O negative blood chahiye" | "mujhe O negative blood chahiye" |
| "do units, no wait, teen units chahiye" | "teen units chahiye" |
| "Um, matlab, Papa ko chest pain ho raha hai" | "Papa ko chest pain ho raha hai" |

Works without punctuation, in Hindi (Devanagari), English and Hinglish. Plain sentences such as "mujhe ambulance nahi chahiye" are left alone. When the clean-up changes something, the chat shows *"Cleaned up · heard …"*.

---

## 4. How Wispr Flow is used

| | How | Status |
|---|---|---|
| **Plan by voice** | Wispr Notetaker records planning calls; Claude Code reads them through the read-only **Wispr Flow MCP** ([`.mcp.json`](.mcp.json)) | Set up |
| **Build by voice** | Prompts, code comments and commits dictated with **Wispr Flow** (Ctrl+Win) into Claude Code / VS Code | Daily workflow |
| **Run** | Flow-style clean-up of every transcript inside the app | Live |
| **Listen in-app** | Tested adapter for the **Wispr Flow API** ([`server/src/voice/wispr.ts`](server/src/voice/wispr.ts)), off until access is approved | Ready |

Time saved: Wispr Flow is ~4× faster than typing (~220 vs 45 wpm); ~11 s saved on every 12-word SOS sentence; ~47 min a day on prompts. Details on the in-app Wispr Flow tab (`/evaluation#wispr`).

---

## 5. Architecture and tech

```mermaid
flowchart LR
    subgraph Browser["Browser · React 19 + Vite"]
        SR["Web Speech API<br/>speech-to-text"] --> CL["cleanup.ts<br/>fillers · corrections"] --> AG["agentEngine.ts<br/>rule-based, no LLM"]
        AG --> UI["Pages · MapLibre map · spoken replies"]
    end
    subgraph Server["Node + Express (one container)"]
        API["/api: places · voice · ambulances · stream"]
        WEB["serves the built web app"]
        OV["Overpass client + offline snapshot"]
        API --> OV
    end
    UI -- "/api" --> API
    OV --> OSM["OpenStreetMap"]
    API -. "only if a key is set" .-> WF["Wispr Flow API / Gnani"]
```

- **No LLM at runtime:** the agent is rule-based, so it is instant, costs ₹0 per request, and never invents medical advice.
- **Stack:** React 19 · TypeScript · Vite 8 · Tailwind v4 · Zustand · MapLibre GL · Node + Express · OpenStreetMap / Overpass · Docker.
- **Build tools:** Wispr Flow (dictation, Notetaker MCP) · Claude Code · Remotion + ElevenLabs (demo video, in [`video/`](video/README.md)).

---

## 6. Third-party services, keys and risks

All optional except the free public services. The app runs with **no keys**.

| Service | Used for | Cost | Key | If missing / down |
|---|---|---|---|---|
| Browser Web Speech API | Speech-to-text, spoken replies | Free | none | Text input + suggestion chips |
| OpenStreetMap + Overpass | Hospitals, pharmacies, blood banks | Free (ODbL, fair use ~10k req/day) | none | Parallel mirrors, cache, bundled offline snapshot |
| Esri / OpenFreeMap tiles | Map background | Free | none | Fallback tile style |
| Wispr Flow API | Premium speech-to-text | Enterprise, approval-only | `WISPR_API_KEY` | "key not set" → browser speech |
| Gnani Prisma / Timbre | Optional STT / TTS | Usage-based | `GNANI_API_KEY` | Off by default |
| Mapbox Directions | Turn-by-turn routes | 100k req/month free | `VITE_MAPBOX_TOKEN` | Straight route + Google Maps link |
| Google Maps links | Navigation | Free deep links | none | n/a |

Fuller cost and risk table with mitigations: pitch deck, slide 15.

---

## 7. Environment variables

Every variable is listed with comments in [`.env.example`](.env.example). **None are required.** Empty values and obvious placeholders (`your-key`, `<key>`, `changeme`) count as "not set".

| Variable | Default | Purpose |
|---|---|---|
| `HOST_PORT` | `8080` | Host port for `docker compose up` |
| `PORT` | `4001` | API port (hosts like Render/Railway set it) |
| `STATIC_DIR` | `/app/dist` in Docker | Built web app served by the API |
| `VITE_API_BASE_URL` | same origin | Only if the API is on another domain |
| `VITE_DEMO_VIDEO_URL` | the published demo | Video on `/evaluation` |
| `VITE_MAPBOX_TOKEN` | not set | Optional directions |
| `API_PROXY_TARGET` | `http://localhost:$PORT` | Local dev proxy only |
| `DATABASE_URL` | in-memory store | Optional Postgres/PostGIS (`docker compose --profile db up`) |
| `OVERPASS_ENDPOINTS` | 4 public mirrors | Places data sources |
| `PLACES_REFRESH_DAYS` | `7` | Cache refresh |
| `ENABLE_MAPPLS`, `MAPPLS_CLIENT_ID`, `MAPPLS_CLIENT_SECRET` | off | Optional enrichment |
| `ENABLE_GOOGLE`, `GOOGLE_PLACES_API_KEY` | off | Optional enrichment |
| `WISPR_API_KEY`, `WISPR_BASE_URL` | not set | Optional Wispr Flow speech-to-text |
| `VOICE_TTS` | `browser` | `browser` or `gnani` |
| `GNANI_API_KEY`, `GNANI_BASE_URL`, `GNANI_STT_MODEL`, `GNANI_STT_LANGUAGE`, `GNANI_TTS_MODEL`, `GNANI_VOICE_HI/EN/HINGLISH` | not set / sensible defaults | Optional Gnani fallback |

---

## 8. Deploy a public link

The same Docker image runs anywhere. It must be **HTTPS** so browsers allow the microphone; every host below gives you that.

**Render (free, easiest):** the live demo above runs this way, from the [`render.yaml`](render.yaml) blueprint.
1. Sign in at [render.com](https://render.com) with GitHub.
2. **New → Blueprint** → pick `provanshh/wisprxscalar` → **Apply**. Render builds the `Dockerfile` (about 5–8 minutes).
3. Open the `https://<name>.onrender.com` URL and check `/api/health`.
4. Free services sleep after ~15 minutes idle. The start page [`docs/index.html`](docs/index.html), served by GitHub Pages (Settings → Pages → branch `main`, folder `/docs`), loads instantly, wakes the server and shows when it is ready.

**Other hosts:** Railway, Fly.io, Google Cloud Run or any VPS: point them at the `Dockerfile`; they set `PORT` and give you HTTPS.

**Not recommended:** Vercel or Netlify alone. They host only the web app, not the API, so the live map falls back to offline data.

---

## 9. Local development and tests

**Needs:** Node 22.6+ and npm.

```bash
npm install && npm install --prefix server
npm run dev            # API on :4001, then the web app on http://localhost:5173 (one terminal)
npm test               # 20 clean-up tests
npm run test:server    # 6 server tests
npm run build          # production build of the web app
```

If another app already uses port 4001, `npm run dev` says so; set `PORT=4002` in `.env`.

---

## 10. Project structure and API

```
wisprxscalar/
├── Dockerfile · docker-compose.yml · render.yaml · .env.example
├── src/                      # React app
│   ├── services/voice/       # voiceService, cleanup.ts (+ tests), recorder, intent
│   ├── services/agent/       # SOS agent: languages, 13 emergencies, blood matching
│   ├── pages/                # Home, Agent, Blood, Hospitals, Map, WhatsApp, Evaluation …
│   └── components/           # map, voice boxes, evaluation + Wispr Flow tab, UI kit
├── server/                   # Express API (also serves the built app in Docker)
│   ├── src/routes/           # places, voice, ambulances, emergency, register, stream
│   ├── src/voice/            # wispr.ts (Flow API adapter), gnani.ts (optional)
│   └── data/                 # 163 real OSM places (offline snapshot)
├── docs/HelpMe-pitch-deck.pdf
├── video/                    # demo video + pitch deck source (Remotion)
└── .mcp.json                 # Wispr Flow MCP for Claude Code
```

| Method | Path | Returns |
|---|---|---|
| GET | `/api/health` | status, which optional services are on |
| GET | `/api/voice/status` | `{ stt, tts, wispr, gnani }` (`browser` when no keys) |
| POST | `/api/voice/stt` | transcript (only with a server key; else 503 "key not set") |
| GET | `/api/places?lat&lng&kind` | nearby OSM places |
| GET | `/api/ambulances`, `/api/emergency-numbers` | demo ambulances, 112 / 108 / 102 |
| GET | `/api/stream` | live updates (SSE) |

---

## 11. Security, privacy and honest limits

- No keys in the repo. `.env` is git-ignored; keys stay on the server and never reach the browser.
- HelpMe stores no audio. Location is used only in the browser to sort nearby places.
- First aid is fixed, reviewed text: nothing is generated by a model.
- **Demo / simulated (labelled in the app):** donors, ambulances, WhatsApp messages, Aadhaar/selfie steps.
- Place data is densest around Rohini, Delhi (offline snapshot). Speech quality depends on the browser (best in Chrome and Edge).

---

## 12. What's new in this version

HelpMe started as [helpme-gnaniai-vansh](https://github.com/provanshh/helpme-gnaniai-vansh) (an earlier voice challenge entry). For India Runs on Voice:

- **Panic-proof clean-up** for fillers and self-corrections, shown openly in the chat, with 20 tests
- **Wispr Flow** build workflow (dictation + MCP) and a tested Flow API adapter
- Gnani reduced to an optional fallback; browser speech by default
- **One-command Docker** setup, a full `.env.example`, deploy blueprint
- Judges' page with the demo video and a Wispr Flow tab; demo video and pitch deck

---

<div align="center">

**HelpMe: madad, bas ek sentence door.**

**Vansh Singla** · Maharaja Agrasen Institute of Technology, Delhi · [vs.vansh19@gmail.com](mailto:vs.vansh19@gmail.com) · [github.com/provanshh](https://github.com/provanshh)

</div>
