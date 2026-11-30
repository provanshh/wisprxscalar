<div align="center">

# 🩺 HelpMe

### Emergency medical help for India, one spoken sentence away.

**Speak in Hindi, English or Hinglish, even mid-panic. HelpMe works out what you meant, acts at once, and replies in your language.**

`React 19` · `TypeScript` · `Vite 8` · `Tailwind v4` · `Express` · `MapLibre` · `OpenStreetMap` · `Web Speech` · **`Wispr Flow + MCP`**

Built for **India Runs on Voice**, the Scaler × Wispr hackathon · Track: **Healthcare**
by **Vansh Singla**, Maharaja Agrasen Institute of Technology, Delhi

### ▶️ [Watch the 2:44 demo video](https://www.youtube.com/watch?v=2SG1fdlW3Ck) · 📄 [Pitch deck (PDF)](docs/HelpMe-pitch-deck.pdf)

[![HelpMe demo video](https://img.youtube.com/vi/2SG1fdlW3Ck/hqdefault.jpg)](https://www.youtube.com/watch?v=2SG1fdlW3Ck)

**🎯 Judges: open [`/evaluation`](http://localhost:5173/evaluation) for the demo video, impact, voice pipeline and every workflow diagram, and its [Wispr Flow tab](http://localhost:5173/evaluation#wispr) (`/evaluation#wispr`) for where Wispr Flow fits, time saved and who it helps.**

</div>

> **Built on earlier work.** HelpMe started as [helpme-gnaniai-vansh](https://github.com/provanshh/helpme-gnaniai-vansh) (an earlier voice challenge entry). This repo is the hackathon version: a new voice clean-up layer, Gnani reduced to an optional fallback, a Wispr Flow build workflow (dictation + MCP), and updated app, docs and judges' page. See [What's new in this version](#whats-new-in-this-version).

---

## Table of contents

1. [Why HelpMe](#1-why-helpme)
2. [Panic-proof voice input](#2-panic-proof-voice-input)
3. [How Wispr Flow is used](#3-how-wispr-flow-is-used)
4. [What it does](#4-what-it-does)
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

## 2. Panic-proof voice input

People in an emergency don't speak in clean sentences. They say *"um"*, stutter, mix Hindi and English, and correct themselves halfway:

> *"B positive blood chahiye, um, do units, Saroj hospital mein, nahi nahi, AIIMS hospital"*

A speech engine writes all of that down, and an agent then picks the wrong hospital. Wispr Flow's big idea is to output **what the person meant**. HelpMe applies the same idea to every spoken request with its own clean-up step ([`src/services/voice/cleanup.ts`](src/services/voice/cleanup.ts)):

| Heard | Agent reads |
|---|---|
| "…do units, Saroj hospital mein, nahi nahi, AIIMS hospital" | "…do units, AIIMS hospital mein" → hospital slot = **AIIMS hospital** |
| "mujhe B positive nahi nahi O negative blood chahiye" | "mujhe O negative blood chahiye" |
| "do units, no wait, teen units chahiye" | "teen units chahiye" |
| "Um, matlab, Papa ko chest pain ho raha hai" | "Papa ko chest pain ho raha hai" |
| "मुझे रोहिणी में नहीं नहीं पीतमपुरा में अस्पताल चाहिए" | "मुझे पीतमपुरा में अस्पताल चाहिए" |

- Works **with or without punctuation** (browser recognition usually returns none), in Hindi, English and Hinglish.
- Corrections are typed when they can be: a blood group replaces the last blood group, a number the last number, a shared word ("hospital") anchors a multi-word name, and postpositions ("mein", "ke paas") stay attached.
- Plain sentences are left alone: *"mujhe ambulance nahi chahiye"* is a negation, not a correction.
- **Nothing is hidden:** when the clean-up changes a sentence, the SOS chat shows *"Cleaned up · heard …"* under it.
- **20 unit tests** (`npm test`), including sentences that must stay unchanged.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant B as Browser speech-to-text
    participant C as HelpMe clean-up
    participant A as Agent engine
    U->>B: "B+ blood chahiye, um, do units, Saroj hospital mein, nahi nahi, AIIMS hospital"
    B->>C: raw transcript (often no punctuation)
    Note over C: drop "um" · apply "nahi nahi" correction
    C->>A: "B+ blood chahiye, do units, AIIMS hospital mein"
    A-->>B: B+ · 2 units · AIIMS hospital → actions run at once
    B-->>U: 🔊 "Ho gaya — 4 blood banks mile, 6 donors alerted"
```

---

## 3. How Wispr Flow is used

Wispr Flow is used in three places: to **plan**, to **build**, and (once API access is approved) to **listen** inside the app.

```mermaid
flowchart LR
    subgraph Plan["Plan by voice"]
      N["Wispr Notetaker<br/>planning calls · user interviews"]
      MCP["Wispr Flow MCP<br/>read-only · .mcp.json"]
      N --> MCP
    end
    subgraph Build["Build by voice"]
      D["Wispr Flow dictation<br/>Ctrl+Win · project dictionary"]
      CC["Claude Code / VS Code"]
      D -->|prompts · code · commits| CC
    end
    MCP -->|meeting notes → tasks| CC
    CC --> GH["GitHub · small commits"]
```

### Plan by voice: Wispr Flow MCP

This repo ships a project MCP config ([`.mcp.json`](.mcp.json)) that connects Claude Code to the **Wispr Flow MCP server** (`https://api.wisprflow.ai/connect/mcp`). It is **read-only** access to your own Wispr Flow account: Notetaker meeting summaries, notes, transcripts, attendees and calendar events. It cannot read dictation history or change anything.

How it fits the build: record planning calls, the Wispr master class, or a short talk with a doctor or a family about emergencies in **Wispr Notetaker**, then ask Claude Code things like *"read my last HelpMe planning call and turn the action items into tasks"* or *"pull quotes from the interview with Dr. X for the impact section"*.

Setup (needs Notetaker and MCP access on your Wispr Flow account):

1. Open Claude Code in this folder and approve the `wispr-flow` project server when asked.
2. Sign in with your Wispr Flow account in the browser when it asks you to authorise (no API key).
3. Check with `claude mcp get wispr-flow`.

> The MCP is a **developer tool**. It is never exposed to HelpMe users, because it reads the developer's own meetings.

### Build by voice: Wispr Flow dictation

- Hold **Ctrl+Win** (Windows) or **Fn** (Mac) and speak prompts into Claude Code, Cursor or VS Code, code comments and commit messages.
- Add project words to Flow's dictionary so they come out right: *HelpMe, Pitampura, Rohini, MapLibre, Zustand, Overpass, agentEngine, cleanup.ts*.
- In VS Code, turn on *Screen Reader Optimized* mode so Flow recognises variable names; in Cursor, say a file name ("tag cleanup dot ts") to attach it to the chat.

### Listen in the app: Wispr Flow API (ready, needs approved access)

The Wispr Flow voice interface API is approval-only. HelpMe includes a tested server adapter ([`server/src/voice/wispr.ts`](server/src/voice/wispr.ts)) that is **off by default** and switches on when `WISPR_API_KEY` is set:

| Flow API field | What HelpMe sends | Why |
|---|---|---|
| `audio` | 16 kHz mono WAV (base64) | The format Flow expects |
| `language` | `["hi", "en"]` or `["en", "hi"]` | Two codes keep code-mixed Hinglish from being forced into one language |
| `context.app.type` | `"ai"` | The user is talking to an agent |
| `context.dictionary_context` | Blood groups, drug names, Delhi localities | Medical terms and place names come out right |
| `context.conversation` | Last 8 turns of the SOS chat | Follow-ups are transcribed in context |

Speech-to-text order on the server: **Wispr Flow** (if a key is set) → **Gnani** (optional) → otherwise the browser does it. The clean-up step runs on every transcript either way.

---

## 4. What it does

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

## 5. Architecture

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser: React 19 + Vite"]
        UI["Pages<br/>Home · SOS Agent · Services · Map · WhatsApp · Donor"]
        SR["Web Speech API<br/>speech-to-text"]
        CL["cleanup.ts<br/>fillers · self-corrections"]
        AG["agentEngine.ts<br/>rule-based agent"]
        SPK["speechSynthesis<br/>replies in hi-IN / en-IN"]
        ST["Zustand stores (persist)"]
        MAP["MapLibre GL"]
        UI --> SR --> CL --> AG --> UI
        AG --> SPK
        AG --> ST
        UI --> MAP
    end

    subgraph Server["⚙️ Node + Express (tsx)"]
        VR["/api/voice<br/>status · stt · tts"]
        PR["/api/places"]
        OT["/api/ambulances · /api/emergency-numbers<br/>/api/register · /api/stream (SSE)"]
        MS[("Memory store<br/>or Postgres/PostGIS")]
        OV["Overpass client<br/>parallel mirrors"]
        PR --> MS
        PR --> OV
    end

    WF["Wispr Flow API<br/>ready · needs approved access"]
    OSM["🌍 OpenStreetMap"]

    UI -. "optional server speech engine" .-> VR
    VR -. "Bearer key" .-> WF
    UI -- "fetch" --> PR
    UI -- "fetch / SSE" --> OT
    OV --> OSM
```

| Decision | Why |
|---|---|
| **Clean-up runs in the browser** | Works with any speech engine, offline once loaded, and is fully testable |
| The agent is **rule-based, not an LLM** | Instant, predictable, and never invents medical advice. First-aid text is fixed and reviewed. |
| **Act first, ask later** | In emergencies a confirmation question wastes seconds. The agent starts with defaults (current location, nearest place) and corrects as the user adds detail. |
| **OSM + bundled snapshot** | Real, free, open data. Overpass mirrors are queried in parallel and the bundled snapshot means the demo never shows an empty map. |
| Speech keys stay on a **server proxy** | The browser never sees a Wispr or Gnani key |

---

## 6. The SOS agent engine

File: `src/services/agent/agentEngine.ts`

```mermaid
flowchart LR
    T["Cleaned transcript<br/>(cleanup.ts)"] --> L["nextLang()<br/>sticky Hindi / English / Hinglish"]
    L --> K["detectTask()<br/>emergency · blood · ambulance ·<br/>hospital · doctor · pharmacy · medicine"]
    K --> S["Slot filling<br/>blood group · units · hospital ·<br/>emergency type"]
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
| **Voice** | Web Speech API (speech-to-text + spoken replies) · **HelpMe clean-up** (`cleanup.ts`) · Wispr Flow API adapter (ready) · Gnani (optional) |
| **Build tools** | **Wispr Flow** dictation · **Wispr Flow MCP** for Claude Code · Claude Code |
| Frontend | React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · React Router 7 · Zustand 5 · Framer Motion · Lucide · react-i18next |
| Maps | MapLibre GL 6 · Mapbox GL (optional) · OpenStreetMap / Overpass |
| Backend | Node · Express 4 · tsx · zod · dotenv · SSE for live updates |
| Database | In-memory store by default; optional Postgres + PostGIS (`docker-compose.yml`) |
| Tests | Node's built-in test runner (`npm test`, `npm run test:server`) |

---

## 9. Project structure

```
wisprxscalar/
├── .mcp.json                       # ⭐ Wispr Flow MCP for Claude Code (read-only Notetaker access)
├── server/                         # Express API
│   ├── src/
│   │   ├── voice/wispr.ts          # Wispr Flow API adapter (off until access is approved)
│   │   ├── voice/gnani.ts          # optional fallback
│   │   ├── routes/voice.ts         # /api/voice: status, stt, tts
│   │   ├── routes/places.ts        # nearby hospitals / pharmacies / blood banks
│   │   ├── overpass/ · ingest/ · db/ · jobs/
│   │   └── index.ts
│   ├── data/osm-rohini-delhi.json  # 163 real OSM places (offline demo)
│   ├── scripts/test-wispr.mjs      # checks a Wispr Flow API key end to end
│   └── tests/
├── src/
│   ├── services/
│   │   ├── voice/cleanup.ts        # ⭐ fillers + self-corrections (with cleanup.test.ts)
│   │   ├── voice/voiceService.ts   # ⭐ listen → clean-up, speak, stopSpeaking
│   │   ├── voice/recorder.ts       # 16 kHz WAV recorder for server engines
│   │   └── agent/agentEngine.ts    # ⭐ SOS agent: languages, emergencies, blood matching
│   ├── pages/                      # Home, Agent, Voice, Hospitals, Blood, Ambulance, Doctors, Pharmacy, Map, WhatsApp …
│   ├── components/                 # map, voice boxes, evaluation panel, walkthrough, UI kit
│   └── i18n/                       # English + Hindi
├── design-reference/               # desktop + mobile screen designs
└── docs/MISSION.md
```

---

## 10. API reference

| Method | Path | Body / query | Returns |
|---|---|---|---|
| GET | `/api/health` | — | server status |
| GET | `/api/voice/status` | — | `{ stt: "wispr" \| "gnani" \| "browser", tts: "browser" \| "gnani", wispr, gnani }` |
| POST | `/api/voice/stt` | JSON `{ audio: base64 WAV, lang, context? }` or raw `audio/wav` with `?lang=` | `{ transcript, detectedLanguage, provider }` (only with a server engine configured) |
| POST | `/api/voice/tts` | `{ text, lang }` | `audio/wav` (only when `VOICE_TTS=gnani`) |
| GET | `/api/places` | `lat, lng, radius, type` | nearby OSM places |
| GET | `/api/ambulances` | `lat, lng` | nearby ambulances (demo) |
| GET | `/api/emergency-numbers` | — | 112 / 108 / 102 … |
| POST | `/api/register` | provider details | registration record |
| GET | `/api/stream` | — | Server-Sent Events (live updates) |

---

## 11. Setup and running

**Requirements:** Node 22.6+ (for `npm test`) and npm. Chrome or Edge for voice. Docker only for the optional PostGIS database.

```bash
git clone https://github.com/provanshh/wisprxscalar.git
cd wisprxscalar

npm install
npm install --prefix server
cp .env.example .env          # no keys needed for the default voice setup

# one command: starts the API (http://localhost:4001), waits for it, then the web app (http://localhost:5173)
npm run dev

npm test                      # clean-up tests
npm run test:server           # server tests
```

- `npm run dev` shows both logs in one terminal (`[api]` / `[web]`); Ctrl+C stops both. To run them separately: `npm run dev:server` and `npm run dev:web`.
- The web app sends `/api` to the API's `PORT` (default **4001**, away from the 3000/3001 that Next.js apps use). If another app already holds that port, `npm run dev` says so and stops; set `PORT=4002` (any free port) in `.env` and run it again.

---

## 12. Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `WISPR_API_KEY` | server | optional; Wispr Flow API access is approval-only |
| `VOICE_TTS` | server | `browser` (default) or `gnani` |
| `GNANI_API_KEY` | server | optional fallback only |
| `PORT` | server + dev proxy | default `4001`; the web app's `/api` proxy follows it |
| `DATABASE_URL` | server | optional Postgres/PostGIS; empty = in-memory store |
| `OVERPASS_ENDPOINTS` | server | comma-separated Overpass mirrors |
| `VITE_MAPBOX_TOKEN` | client | optional, for Mapbox directions |
| `VITE_API_BASE_URL` | client | empty = use the Vite proxy |
| `VITE_DEMO_VIDEO_URL` | client | YouTube link shown on `/evaluation` |
| `API_PROXY_TARGET` | dev | optional override for where Vite sends `/api` (default `http://localhost:$PORT`) |

---

## 13. Try it: demo script

| Say this | What happens |
|---|---|
| "B positive blood chahiye, um, do units, Saroj hospital mein, nahi nahi, AIIMS hospital" | Clean-up drops "um" and applies the correction → B+ · 2 units · **AIIMS hospital** → blood banks → compatible donors alerted. The chat shows what was heard. |
| "Papa ko chest pain ho raha hai" | Ambulance dispatched, **critical** banner, first aid spoken |
| "Accident ho gaya, sir pe chot hai" | Head injury / accident flow, nearest trauma hospital |
| "मुझे पास का अस्पताल दिखाओ" | Nearest hospital + route, Hindi reply |
| "Nearest pharmacy open now" | Pharmacy list + route, English reply |
| "Who won the cricket match?" | Polite off-topic reply |

Open `/whatsapp` in a second tab to watch the family and donor chats update live.

---

## 14. Security and privacy

- Any speech keys are **server-only** and stored in `.env`, which git ignores.
- With the default setup, speech recognition happens in the browser; HelpMe **does not store audio**.
- The Wispr Flow MCP is a developer tool with read-only access to the developer's own account; it is never exposed to app users.
- The Aadhaar and selfie steps in donor registration are **samples only**; no real ID is uploaded or kept.
- First-aid content is fixed text, not generated, so it cannot be made up by a model.

---

## 15. Limitations and roadmap

**Current limitations (honest):** donors, ambulances and WhatsApp are **demo simulations**; place data is densest around Rohini, Delhi; the agent is rule-based; browser speech quality depends on the browser (best in Chrome and Edge) and browser voices for replies vary by device; the agent does not yet read a locality from speech (it uses your location).

**Next:**
- 🎙️ **Wispr Flow API** for in-app speech-to-text with conversation context, as soon as access is approved (adapter already in place)
- 📞 **Live phone-call agent** so it works from **any phone, even a feature phone**
- 📍 Read the spoken locality ("Pitampura mein") into the location slot
- 💬 Real WhatsApp Business API alerts
- 🏥 Live bed and blood stock from hospitals (ABDM adapter stub in `server/src/adapters/abdm.ts`)

---

## What's new in this version

Compared with the earlier [HelpMe repo](https://github.com/provanshh/helpme-gnaniai-vansh):

- **Panic-proof voice input**: transcript clean-up for fillers and self-corrections, shown openly in the chat, with 20 tests
- **Wispr Flow build workflow**: dictation setup and a project **Wispr Flow MCP** config (`.mcp.json`)
- **Wispr Flow API adapter**, tested and ready for when access is approved
- **Gnani reduced to an optional fallback**; speech recognition and replies use the browser by default
- Agent fix: number words no longer leak into hospital names
- Judges' page, home, onboarding and docs rewritten for India Runs on Voice

---

<div align="center">

**HelpMe: madad, bas ek sentence door.**

Made in Delhi by **Vansh Singla**, Maharaja Agrasen Institute of Technology · [vs.vansh19@gmail.com](mailto:vs.vansh19@gmail.com) · [github.com/provanshh](https://github.com/provanshh)

Built for **India Runs on Voice** (Scaler × Wispr)

</div>
