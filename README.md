<div align="center">

# 🩺 HelpMe

### Emergency medical help for India, one spoken sentence away.

**Speak in Hindi, English or Hinglish, even mid-panic. HelpMe understands what you meant, acts at once, and replies in your language.**
**Speech-to-text runs on the [Wispr Flow](https://wisprflow.ai) voice interface API.**

`React 19` · `TypeScript` · `Vite 8` · `Tailwind v4` · `Express` · `MapLibre` · `OpenStreetMap` · **`Wispr Flow API`** · `Web Speech`

Built for **India Runs on Voice**, the Scaler × Wispr hackathon · Track: **Healthcare**

**🎯 Judges: open [`/evaluation`](http://localhost:5173/evaluation): one screen with the demo video, impact, Wispr Flow usage and every workflow diagram.**

</div>

> **Built on earlier work.** HelpMe started as [helpme-gnaniai-vansh](https://github.com/provanshh/helpme-gnaniai-vansh) (an earlier voice challenge entry). This repo is the hackathon version: the voice layer is rebuilt around Wispr Flow, Gnani is reduced to an optional fallback, and the app, docs and judges' page are updated. See [What's new in this version](#whats-new-in-this-version).

---

## Table of contents

1. [Why HelpMe](#1-why-helpme)
2. [Why Wispr Flow](#2-why-wispr-flow)
3. [What it does](#3-what-it-does)
4. [How the voice pipeline works](#4-how-the-voice-pipeline-works)
5. [Architecture](#5-architecture)
6. [The SOS agent engine](#6-the-sos-agent-engine)
7. [Data sources](#7-data-sources)
8. [Tech stack](#8-tech-stack)
9. [Project structure](#9-project-structure)
10. [API reference](#10-api-reference)
11. [Setup and running](#11-setup-and-running)
12. [Environment variables](#12-environment-variables)
13. [Try it: demo script](#13-try-it-demo-script)
14. [Security and privacy](#14-security-and-privacy)
15. [Limitations and roadmap](#15-limitations-and-roadmap)

---

## 1. Why HelpMe

It's 2 AM and Papa has sudden chest pain. The family panics: *which hospital? where do we get blood? when will the ambulance come?* Every app in this moment expects you to type in English, scroll through lists and make phone calls.

- India records **1,72,890 road-crash deaths a year** (MoRTH, 2023), about **474 a day**.
- **~50,000 deaths a year** could be prevented with timely trauma care (AIIMS-led expert committee).
- India needs about **14.6 million blood units a year** (Govt. of India, 2025).
- Only **~10.6% of Indians speak English** (Census 2011).

**HelpMe turns one spoken sentence into action.** It finds the nearest hospital, dispatches an ambulance, finds blood banks, alerts compatible donors and reads out first aid, in the language the person is already speaking.

---

## 2. Why Wispr Flow

People in an emergency don't speak in clean sentences. They say *"um"*, repeat themselves, switch between Hindi and English, and correct themselves halfway:

> *"B positive blood chahiye, um, do units, Rohini mein, nahi nahi, Pitampura"*

A plain speech-to-text model writes all of that down, and the agent then has to guess which locality is right. **Wispr Flow is built to output what the person meant**: it drops fillers and applies self-corrections, so HelpMe gets

> *"B positive blood chahiye, do units, Pitampura mein"*

and fills the blood group, units and location correctly on the first try.

How HelpMe uses the Flow API (`server/src/voice/wispr.ts`):

| Flow API field | What HelpMe sends | Why |
|---|---|---|
| `audio` | 16 kHz mono WAV (base64), recorded in the browser with silence auto-stop | The format Flow expects |
| `language` | `["hi", "en"]` or `["en", "hi"]` (never just one) | Two codes let Flow handle code-mixed Hinglish instead of forcing one language |
| `context.app.type` | `"ai"` | The user is talking to an agent, not writing an email |
| `context.dictionary_context` | Blood groups, drug names, Delhi localities, "chahiye", "jaldi" … | Gets medical terms and place names right |
| `context.conversation` | The last 8 turns of the SOS agent chat | Follow-ups like *"haan, wahi wala"* are transcribed in context |
| `Authorization: Bearer` | Key kept on the Node server only | The browser never sees it |

**Fallbacks:** with no `WISPR_API_KEY`, the browser's built-in speech recognition is used. Gnani Prisma is an optional server fallback only if you set `GNANI_API_KEY`.

---

## 3. What it does

| Feature | What happens |
|---|---|
| **SOS agent** (`/agent`) | Voice chat on the right, an agent working on its own on the left. It pulls every detail from one sentence and **acts immediately, without asking for confirmation**. Hands-free: it listens again after each reply. |
| **13 emergency types** | Head injury, accident, pregnancy/labour, unconscious, chest pain, breathing, stroke, burns, bites, seizure, poisoning, sugar, allergy. Critical cases trigger an ambulance plus a red banner, and first aid is **spoken**. |
| **Blood requests** | Reads blood group, units and hospital, finds real blood banks, matches **compatible** donors (e.g. O− gives to all) and sends alerts. |
| **Voice on every page** | Hospitals, Blood, Ambulance, Doctors and Pharmacy each have an "Ask by voice" box that acts on that page; anything else is **handed to the SOS agent** pre-filled. |
| **AI helper** (`/voice`) | Greets first in Hinglish, then answers medicine, place and route questions. Shows which speech engine is live. |
| **Live map** (`/map`, home) | Real OSM hospitals, pharmacies, blood banks and clinics; radar scan, search, zoom-to-me, open in Google Maps, route line. |
| **WhatsApp alerts (demo)** (`/whatsapp`) | Family and donor/service chats, Accept/Reject, 4-digit start code, live location, verified start. Syncs live across browser tabs. |
| **Donor registration** (`/donor/register`) | 5 steps: details → blood group → Aadhaar photo (sample) → live selfie (sample) → done. |
| **Languages** | UI in English and Hindi (i18next); the agent detects Hindi, English or Hinglish and **keeps the user's language** for the rest of the conversation. |

---

## 4. How the voice pipeline works

> **Every voice turn = 1 Wispr Flow call (speech → clean text). Replies are spoken by the browser in the same language.**

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant B as Browser (React)
    participant S as HelpMe server (Express)
    participant W as Wispr Flow API
    participant A as Agent engine

    U->>B: "B+ blood chahiye, um, do units, Rohini mein, nahi nahi, Pitampura"
    Note over B: recorder.ts<br/>16 kHz WAV, auto-stop after 1.2 s silence
    B->>S: POST /api/voice/stt { audio, lang, context }
    S->>W: POST /api · language hi,en · app type "ai" · dictionary · last 8 turns
    W-->>S: "B+ blood chahiye, do units, Pitampura mein"
    S-->>B: { transcript, provider: "wispr-flow" }
    B->>A: agentStep(transcript)
    Note over A: detect language → detect task<br/>fill slots → act at once
    A-->>B: actions + reply text (same language)
    B-->>U: 🔊 speechSynthesis: "Ho gaya — Pitampura ke paas 4 blood banks mile, 6 donors alerted."
```

**Engineering details**

- **Server-side proxy** (`server/src/routes/voice.ts`): keys never reach the browser. `/api/voice/status` tells the client which engines are live.
- **Provider order for speech-to-text:** Wispr Flow → Gnani Prisma (only if configured) → browser Web Speech API.
- **Speaking replies:** the browser's own voice by default, with one consistent voice per language (natural/online voices preferred). Gnani Timbre can be switched on with `VOICE_TTS=gnani`.
- **Interruptible:** `stopSpeaking()` cancels the current reply so the user can talk over the agent.
- **Tested:** unit tests for the Flow request body (`server/tests/wispr.test.ts`), and `server/scripts/test-wispr.mjs` checks a real key end to end.

---

## 5. Architecture

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser: React 19 + Vite"]
        UI["Pages<br/>Home · SOS Agent · Services · Map · WhatsApp · Donor"]
        REC["recorder.ts<br/>16 kHz WAV + silence detect"]
        VS["voiceService.ts<br/>Wispr first · browser fallback · stopSpeaking"]
        SPK["speechSynthesis<br/>replies in hi-IN / en-IN"]
        AG["agentEngine.ts<br/>rule-based agent"]
        ST["Zustand stores (persist)<br/>requests · donors · WhatsApp demo"]
        MAP["MapLibre GL<br/>radar · markers · routes"]
        UI --> REC --> VS
        VS --> AG --> UI
        AG --> SPK
        AG --> ST
        UI --> MAP
    end

    subgraph Server["⚙️ Node + Express (tsx)"]
        VR["/api/voice<br/>status · stt · tts"]
        PR["/api/places"]
        OT["/api/ambulances · /api/emergency-numbers<br/>/api/register · /api/stream (SSE)"]
        MS[("Memory store<br/>or Postgres/PostGIS")]
        SNAP[("OSM snapshot<br/>163 places · Rohini, Delhi")]
        OV["Overpass client<br/>parallel mirrors · 35 s timeout"]
        PR --> MS
        PR --> OV
        MS --- SNAP
    end

    WF["🟢 Wispr Flow API<br/>speech → clean text"]
    GN["Gnani (optional fallback)"]
    OSM["🌍 OpenStreetMap<br/>Overpass API"]

    VS -- "base64 WAV + context" --> VR
    VR -- "Bearer key" --> WF
    VR -. "only if configured" .-> GN
    UI -- "fetch" --> PR
    UI -- "fetch / SSE" --> OT
    OV --> OSM
```

| Decision | Why |
|---|---|
| Wispr Flow is called through a **server proxy** | Keeps the API key secret and lets us add context, dictionary and fallbacks in one place |
| The agent is **rule-based, not an LLM** | Instant, predictable, works offline once loaded, and never invents medical advice. First-aid text is fixed and reviewed. |
| **Act first, ask later** | In emergencies a confirmation question wastes seconds. The agent starts with defaults (current location, nearest place) and corrects as the user adds detail. |
| **OSM + bundled snapshot** | Real, free, open data. Overpass mirrors are queried in parallel and the bundled snapshot means the demo never shows an empty map. |

---

## 6. The SOS agent engine

File: `src/services/agent/agentEngine.ts`

```mermaid
flowchart LR
    T["Clean transcript<br/>from Wispr Flow"] --> L["nextLang()<br/>sticky Hindi / English / Hinglish"]
    L --> K["detectTask()<br/>emergency · blood · ambulance ·<br/>hospital · doctor · pharmacy · medicine"]
    K --> S["Slot filling<br/>blood group · units · hospital ·<br/>emergency type · location"]
    S --> R["agentStep() → actions[] run immediately"]
    R --> O["Reply text in the user's language → spoken"]
    K -->|no match| N["Off-topic guard"]
```

- **Language**: Devanagari → Hindi; Hinglish markers (`chahiye`, `kahan`, `jaldi` …) → Hinglish; otherwise English. Once chosen, the language stays for the session unless the user clearly switches.
- **Emergencies**: 13 entries, each with keywords (English, Hindi and Hinglish), a `critical` flag and spoken first-aid steps.
- **Blood matching**: `COMPATIBLE` table for recipient → donor groups (e.g. AB+ receives from all, O− only from O−).
- **Interrupt queue**: if the user speaks while the agent is talking, speech stops and the new sentence is processed.
- **Hand-off**: service pages send `/agent?q=<transcript>` so the agent starts with the request already filled.

---

## 7. Data sources

| Data | Source | Notes |
|---|---|---|
| Hospitals, clinics, pharmacies, blood banks | **OpenStreetMap** via Overpass API | Mirrors queried in parallel; bundled snapshot `server/data/osm-rohini-delhi.json` (163 real places) |
| Emergency numbers | 112 / 108 / 102 (built in) | `/api/emergency-numbers` |
| Donors, ambulances | Sample data (demo) | Clearly marked "demo" in the UI |
| Photos | Wikimedia Commons, randomuser.me avatars, generated doctor images | `src/lib/images.ts` |

---

## 8. Tech stack

| Layer | Technology |
|---|---|
| **Voice** | **Wispr Flow voice interface API** (speech-to-text) · Web Speech API (fallback recognition + spoken replies) · Gnani (optional fallback) |
| Frontend | React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · React Router 7 · Zustand 5 · Framer Motion · Lucide · react-i18next |
| Maps | MapLibre GL 6 · Mapbox GL (optional) · OpenStreetMap / Overpass |
| Backend | Node · Express 4 · tsx · zod · dotenv · SSE for live updates |
| Database | In-memory store by default; optional Postgres + PostGIS (`docker-compose.yml`) |
| Audio | Web Audio API: mic capture → downsample to 16 kHz → WAV encode in the browser |

---

## 9. Project structure

```
wisprxscalar/
├── server/                         # Express API
│   ├── src/
│   │   ├── voice/wispr.ts          # ⭐ Wispr Flow client: languages, dictionary, conversation context
│   │   ├── voice/gnani.ts          # optional fallback (Prisma STT, Timbre TTS)
│   │   ├── routes/voice.ts         # ⭐ /api/voice: status, stt, tts
│   │   ├── routes/places.ts        # nearby hospitals / pharmacies / blood banks
│   │   ├── routes/ambulances.ts · emergency.ts · register.ts · stream.ts · admin.ts
│   │   ├── overpass/ · ingest/ · db/ · jobs/
│   │   ├── config.ts               # env config
│   │   └── index.ts                # app wiring
│   ├── data/osm-rohini-delhi.json  # 163 real OSM places (offline demo)
│   ├── scripts/test-wispr.mjs      # ⭐ checks your Wispr Flow key end to end
│   └── tests/                      # node:test unit tests
├── src/
│   ├── services/
│   │   ├── voice/voiceService.ts   # ⭐ provider choice, listen (with context), speak, stopSpeaking
│   │   ├── voice/recorder.ts       # ⭐ 16 kHz WAV recorder, silence auto-stop
│   │   ├── voice/intent.ts         # page-level intent parser
│   │   └── agent/agentEngine.ts    # ⭐ SOS agent: languages, emergencies, blood matching
│   ├── pages/                      # Home, Agent, Voice, Hospitals, Blood, Ambulance, Doctors, Pharmacy, Map, WhatsApp …
│   ├── components/                 # map, voice boxes, evaluation panel, walkthrough, UI kit
│   ├── i18n/                       # English + Hindi
│   └── lib/                        # api, geo, images, maplibre setup
├── design-reference/               # desktop + mobile screen designs
├── docs/MISSION.md
└── docker-compose.yml              # optional PostGIS
```

---

## 10. API reference

| Method | Path | Body / query | Returns |
|---|---|---|---|
| GET | `/api/health` | — | server status |
| GET | `/api/voice/status` | — | `{ stt: "wispr" \| "gnani" \| "browser", tts: "browser" \| "gnani", wispr, gnani }` |
| POST | `/api/voice/stt` | JSON `{ audio: base64 WAV, lang, context?: { surface, messages, screen } }` or raw `audio/wav` with `?lang=` | `{ transcript, detectedLanguage, provider }` |
| POST | `/api/voice/tts` | `{ text, lang }` | `audio/wav` (only when `VOICE_TTS=gnani`) |
| GET | `/api/places` | `lat, lng, radius, type` | nearby OSM places |
| GET | `/api/ambulances` | `lat, lng` | nearby ambulances (demo) |
| GET | `/api/emergency-numbers` | — | 112 / 108 / 102 … |
| POST | `/api/register` | provider details | registration record |
| GET | `/api/stream` | — | Server-Sent Events (live updates) |

---

## 11. Setup and running

**Requirements:** Node 20+ and npm. Docker is only needed for the optional PostGIS database.

```bash
git clone https://github.com/provanshh/wisprxscalar.git
cd wisprxscalar

npm install
npm install --prefix server

cp .env.example .env          # add WISPR_API_KEY (read by the server only)

# check that your Wispr Flow key works (on Windows it makes a sample WAV for you)
cd server && node scripts/test-wispr.mjs && cd ..

# run API (http://localhost:3001) and web app (http://localhost:5173)
npm run dev:server            # terminal 1
npm run dev                   # terminal 2
```

Vite proxies `/api` → `localhost:3001`. Production build: `npm run build`. Server tests: `npm run test:server`.

> No Wispr key yet? The app still works: it falls back to the browser's speech recognition (best in Chrome or Edge).

---

## 12. Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `WISPR_API_KEY` | server | **Wispr Flow API key** (from [platform.wisprflow.ai](https://platform.wisprflow.ai)). Never prefix with `VITE_`. |
| `WISPR_BASE_URL` | server | default `https://platform-api.wisprflow.ai/api/v1/dash` |
| `VOICE_TTS` | server | `browser` (default) or `gnani` |
| `GNANI_API_KEY` | server | optional fallback only |
| `PORT` | server | default `3001` |
| `DATABASE_URL` | server | optional Postgres/PostGIS; empty = in-memory store |
| `OVERPASS_ENDPOINTS` | server | comma-separated Overpass mirrors |
| `VITE_MAPBOX_TOKEN` | client | optional, for Mapbox directions |
| `VITE_API_BASE_URL` | client | empty = use the Vite proxy |
| `VITE_DEMO_VIDEO_URL` | client | YouTube link shown on `/evaluation` |

---

## 13. Try it: demo script

| Say this | What happens |
|---|---|
| "B positive blood chahiye, um, do units, Rohini mein, nahi nahi, Pitampura" | Wispr Flow drops the filler and applies the correction → blood request for **Pitampura** → blood banks → compatible donors alerted → WhatsApp alert |
| "Papa ko chest pain ho raha hai" | Ambulance dispatched, **critical** banner, first aid spoken |
| "Accident ho gaya, sir pe chot hai" | Head injury / accident flow, nearest trauma hospital |
| "मुझे पास का अस्पताल दिखाओ" | Nearest hospital + route, Hindi reply |
| "Nearest pharmacy open now" | Pharmacy list + route, English reply |
| "Who won the cricket match?" | Polite off-topic reply |

Open `/whatsapp` in a second tab to watch the family and donor chats update live.

---

## 14. Security and privacy

- API keys are **server-only** and stored in `.env`, which git ignores.
- Audio goes browser → HelpMe server → Wispr Flow and is **not stored** by HelpMe.
- The Aadhaar and selfie steps in donor registration are **samples only**; no real ID is uploaded or kept.
- Location is used only in the browser to sort nearby places; nothing is tracked in the background.
- First-aid content is fixed text, not generated, so it cannot be made up by a model.

---

## 15. Limitations and roadmap

**Current limitations (honest):** donors, ambulances and WhatsApp are **demo simulations**; place data is densest around Rohini, Delhi (bundled snapshot); the agent is rule-based; browser voices for spoken replies vary by device.

**Next:**
- ⚡ **Streaming** with the Wispr Flow WebSocket API for sub-second, partial transcripts
- 📞 **Live phone-call agent** so it works from **any phone, even a feature phone**
- 🗣️ More Indian languages end to end: Tamil, Telugu, Bengali, Marathi, Kannada, Gujarati …
- 💬 Real WhatsApp Business API alerts
- 🏥 Live bed and blood stock from hospitals (ABDM adapter stub in `server/src/adapters/abdm.ts`)

---

## What's new in this version

Compared with the earlier [HelpMe repo](https://github.com/provanshh/helpme-gnaniai-vansh):

- **Wispr Flow** is the primary speech-to-text engine, with app type, Hinglish language pair, medical dictionary and conversation context (`server/src/voice/wispr.ts`)
- **Gnani reduced to an optional fallback**; spoken replies use the browser by default
- SOS agent and page voice boxes send **context** with each recording
- Browser recognition no longer hangs on silence; one consistent browser voice per language
- Judges' page, home, onboarding and docs rewritten for India Runs on Voice
- Unit tests and a key-check script for the Flow integration

---

<div align="center">

**HelpMe: madad, bas ek sentence door.**

Made in Delhi by **Vansh Singla** · [vs.vansh19@gmail.com](mailto:vs.vansh19@gmail.com) · [github.com/provanshh](https://github.com/provanshh)

Speech-to-text by **Wispr Flow** · Built for **India Runs on Voice** (Scaler × Wispr)

</div>
