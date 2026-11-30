# HelpMe demo video

A 2:44 flat-vector product video ([watch on YouTube](https://www.youtube.com/watch?v=2SG1fdlW3Ck)), made with [Remotion](https://www.remotion.dev) (React → MP4). Every scene shows a real HelpMe feature with a voice example; sound effects and the music bed are synthesised in code.

| Scene | What it shows |
|---|---|
| 01 Hook | 2 AM, chest pain, an English-only form that wants you to *type* |
| 02 Problem | Shaking hands, 89% don't speak English, millions can't read a form |
| 03 Reveal | HelpMe: one spoken sentence, no typing, no forms |
| 04 Panic-proof voice | "…Saroj hospital mein, nahi nahi, AIIMS hospital" → clean request, slots filled |
| 05 SOS agent | Chest pain → ambulance, hospital alert, critical banner, first aid spoken |
| 06 Find blood | Real blood banks, compatible donors only, live request |
| 07 WhatsApp alerts | Accept, start code 1876, live location, verified |
| 08 Voice on every page | Hindi and English questions answered; bigger asks handed to the SOS agent |
| 09 Live map | Radar, real places, fastest route, open in Google Maps |
| 10 Donors + languages | 5-step donor sign-up; replies stay in Hindi, Hinglish or English |
| 11 Built with Wispr Flow | Notetaker → MCP → Claude Code; Ctrl+Win dictation; 4× faster, ~47 min/day |
| 12 Impact | Who it helps; ~11 s saved on every SOS sentence |
| 13 Close | *Madad, bas ek sentence door.* |

## Commands

```bash
npm install
npm run studio          # preview and scrub in the browser
npm run render          # -> out/helpme-demo-final.mp4 (sound effects generated first, loudness set to -16 LUFS after)
npm run script:export   # rewrite VOICEOVER_SCRIPT.md from src/script.ts
```

## Adding the voiceover

1. Generate each line in ElevenLabs using [VOICEOVER_SCRIPT.md](VOICEOVER_SCRIPT.md); save as `public/voice/<file name>.mp3`.
2. `npm run voice:scan` measures every clip; scenes stretch to fit the real audio and visuals stay in sync with each line.
3. `npm run render`. The music bed ducks automatically under the voice.

The words, timing and captions all come from [`src/script.ts`](src/script.ts).
