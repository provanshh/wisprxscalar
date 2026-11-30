import { apiUrl } from '@/lib/api';
import { cleanTranscript, type CleanResult } from './cleanup';
import { interpret as parseIntent, type ReplyLang } from './intent';
import { recordWav, stopRecording, isRecording } from './recorder';

export type VoiceToolName =
  | 'findBlood'
  | 'findPlaces'
  | 'requestAmbulance'
  | 'sendAlert'
  | 'switchLanguage';

export interface VoiceToolCall {
  name: VoiceToolName;
  args: Record<string, string>;
}

export interface VoiceResult {
  transcript: string;
  reply: string;
  replyLang: ReplyLang;
  tools: VoiceToolCall[];
}

/** Who turns speech into text: Wispr Flow (primary), Gnani Prisma (optional fallback) or the browser. */
export type SttProvider = 'wispr' | 'gnani' | 'browser';
/** Who speaks replies: the browser's own voice (default) or Gnani Timbre (opt-in on the server). */
export type TtsProvider = 'browser' | 'gnani';

export interface VoiceProviders {
  stt: SttProvider;
  tts: TtsProvider;
}

/**
 * Optional context sent with the audio. Wispr Flow uses it to resolve names, places
 * and ambiguous words ("B" vs "bee") from what was just said and what is on screen.
 */
export interface ListenContext {
  surface?: string;
  messages?: { role: 'user' | 'assistant'; content: string }[];
  screen?: string;
}

export interface VoiceService {
  /** Records until silence/tap, returns the transcript. */
  startListening(lang: string, context?: ListenContext): Promise<string>;
  stopListening(): void;
  isListening(): boolean;
  speak(text: string, lang: string): Promise<void>;
  interpret(transcript: string, uiLang: string): VoiceResult;
  provider(): Promise<VoiceProviders>;
}

/* ---------------- provider detection ---------------- */

const BROWSER_ONLY: VoiceProviders = { stt: 'browser', tts: 'browser' };
let providerPromise: Promise<VoiceProviders> | null = null;
function detectProvider(): Promise<VoiceProviders> {
  if (!providerPromise) {
    providerPromise = fetch(apiUrl('/api/voice/status'))
      .then((r) => (r.ok ? r.json() : BROWSER_ONLY))
      .then(
        (d: Partial<VoiceProviders>): VoiceProviders => ({
          stt: d.stt === 'wispr' || d.stt === 'gnani' ? d.stt : 'browser',
          tts: d.tts === 'gnani' ? 'gnani' : 'browser',
        }),
      )
      .catch(() => BROWSER_ONLY);
  }
  return providerPromise;
}

/** BCP-47 tag for the browser's speech engines. Hinglish is spoken/heard as hi-IN. */
function bcp47(lang: string): string {
  const l = (lang || 'en').toLowerCase();
  if (l.startsWith('en')) return 'en-IN';
  if (l.startsWith('hi')) return 'hi-IN';
  return `${l.slice(0, 2)}-IN`;
}

/* ---------------- browser speech recognition (no key needed) ---------------- */

type SpeechRec = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
type SpeechRecCtor = new () => SpeechRec;
let browserRec: SpeechRec | null = null;

function browserListen(lang: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const w = window as unknown as { SpeechRecognition?: SpeechRecCtor; webkitSpeechRecognition?: SpeechRecCtor };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) {
      reject(new Error('Speech recognition not supported in this browser'));
      return;
    }
    const rec = new SR();
    browserRec = rec;
    rec.lang = bcp47(lang);
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => resolve(ev.results[0]?.[0]?.transcript ?? '');
    rec.onerror = () => reject(new Error('Listening failed'));
    rec.onend = () => {
      browserRec = null;
      reject(new Error('No speech detected')); // no-op if a result already arrived
    };
    rec.start();
  });
}

/* ---------------- Wispr Flow / Gnani STT via our backend proxy ---------------- */

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

async function serverListen(lang: string, context?: ListenContext): Promise<string> {
  const wav = await recordWav(); // 16 kHz mono WAV, auto-stops on silence
  const r = await fetch(apiUrl('/api/voice/stt'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio: await blobToBase64(wav), lang, context }),
  });
  if (!r.ok) throw new Error(`STT failed (${r.status})`);
  const data = (await r.json()) as { transcript?: string };
  const text = (data.transcript ?? '').trim();
  if (!text) throw new Error('No speech detected');
  return text;
}

/* ---------------- speaking replies ---------------- */

let currentAudio: HTMLAudioElement | null = null;
let speakSeq = 0;
let currentDone: (() => void) | null = null;

/** Stop anything currently playing (server audio or browser voice) so the user can talk over it. */
export function stopSpeaking() {
  speakSeq++;
  currentAudio?.pause();
  currentAudio = null;
  const done = currentDone;
  currentDone = null;
  done?.();
  window.speechSynthesis?.cancel();
}

/** One consistent voice per language: prefer natural/online voices, then Google, then any match. */
const voiceCache = new Map<string, SpeechSynthesisVoice | null>();
function pickVoice(tag: string): SpeechSynthesisVoice | null {
  if (voiceCache.has(tag)) return voiceCache.get(tag) ?? null;
  const voices = window.speechSynthesis?.getVoices() ?? [];
  if (!voices.length) return null; // not loaded yet; try again next time
  const norm = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase();
  const exact = voices.filter((v) => norm(v) === tag.toLowerCase());
  const base = voices.filter((v) => norm(v).startsWith(tag.slice(0, 2).toLowerCase()));
  const pool = exact.length ? exact : base;
  const best =
    pool.find((v) => /natural|online/i.test(v.name)) ?? pool.find((v) => /google/i.test(v.name)) ?? pool[0] ?? null;
  voiceCache.set(tag, best);
  return best;
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => voiceCache.clear();
}

function browserSpeak(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    if (!window.speechSynthesis) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = bcp47(lang);
    let voice = pickVoice(u.lang);
    // No Hindi voice installed: Hinglish written in Latin script still sounds right in an Indian English voice.
    if (!voice && u.lang !== 'en-IN' && !/[ऀ-ॿ]/.test(text)) {
      voice = pickVoice('en-IN');
      if (voice) u.lang = 'en-IN';
    }
    if (voice) u.voice = voice;
    currentDone = resolve;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  });
}

async function serverSpeak(text: string, lang: string): Promise<void> {
  const seq = ++speakSeq;
  const r = await fetch(apiUrl('/api/voice/tts'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, lang }),
  });
  if (!r.ok) throw new Error(`TTS failed (${r.status})`);
  const blob = await r.blob();
  if (seq !== speakSeq) return; // interrupted or superseded
  const url = URL.createObjectURL(blob);
  currentAudio?.pause();
  window.speechSynthesis?.cancel();
  const audio = new Audio(url);
  currentAudio = audio;
  await new Promise<void>((resolve) => {
    currentDone = resolve;
    audio.onended = () => resolve();
    audio.onerror = () => resolve();
    audio.play().catch(() => resolve());
  });
  if (currentDone) currentDone = null;
  URL.revokeObjectURL(url);
}

/* ---------------- public service ---------------- */

let lastCleanup: CleanResult | null = null;
/** What the last recording sounded like before clean-up (fillers and self-corrections), for display. */
export function getLastCleanup(): CleanResult | null {
  return lastCleanup;
}

export const voiceService: VoiceService = {
  async startListening(lang, context) {
    lastCleanup = null;
    const { stt } = await detectProvider();
    const raw = stt === 'browser' ? await browserListen(lang) : await serverListen(lang, context);
    // Panicked speech -> what the person meant: drop "um"s, apply "nahi nahi, X" corrections.
    const cleaned = cleanTranscript(raw);
    if (!cleaned.text) throw new Error('No speech detected');
    lastCleanup = cleaned;
    return cleaned.text;
  },
  stopListening() {
    if (isRecording()) stopRecording();
    browserRec?.stop();
  },
  isListening() {
    return isRecording() || browserRec !== null;
  },
  async speak(text, lang) {
    if ((await detectProvider()).tts === 'gnani') {
      try {
        await serverSpeak(text, lang);
        return;
      } catch (err) {
        console.warn('[voice] server TTS failed, using the browser voice', err);
      }
    }
    stopSpeaking();
    await browserSpeak(text, lang);
  },
  interpret: parseIntent,
  provider: detectProvider,
};
