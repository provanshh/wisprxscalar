/**
 * Wispr Flow voice interface API adapter: speech-to-text that understands what people *meant*.
 * Status: ready and unit-tested, OFF until Wispr approves API access (set WISPR_API_KEY).
 * Today the app uses browser speech-to-text plus src/services/voice/cleanup.ts (same idea, done locally).
 * Docs: https://api-docs.wisprflow.ai/rest_api_transcribe
 *
 *   POST {WISPR_BASE_URL}/api
 *   Authorization: Bearer <WISPR_API_KEY>
 *   body: { audio: base64 16 kHz WAV, language: ISO 639-1[], context: {...} }
 *   ->   { id, text, detected_language, total_time, generated_tokens }
 *
 * Why Wispr for an emergency app: panicked callers say "um", repeat themselves and correct
 * mid-sentence ("Rohini, nahi nahi, Pitampura"). Flow drops the fillers and applies the
 * self-correction, so the agent fills its slots from what the person actually meant.
 */
import { config } from '../config.js';

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface SttContext {
  /** Recent agent conversation, oldest first. Helps Flow resolve names and ambiguous words. */
  messages?: ConversationMessage[];
  /** Plain text of what is on screen (page title, visible place names). */
  screen?: string;
  /** Which part of the app is listening, e.g. "sos-agent", "blood". */
  surface?: string;
}

export interface SttResult {
  transcript: string;
  detectedLanguage: string | null;
  provider: 'wispr-flow' | 'gnani-prisma';
  ms?: number;
}

/** Words Flow should spell correctly: medical terms, blood groups, Delhi localities. */
export const MEDICAL_DICTIONARY = [
  'HelpMe',
  'hospital',
  'ambulance',
  'blood bank',
  'donor',
  'pharmacy',
  'medicine',
  'doctor',
  'clinic',
  'A positive',
  'A negative',
  'B positive',
  'B negative',
  'AB positive',
  'AB negative',
  'O positive',
  'O negative',
  'paracetamol',
  'ORS',
  'insulin',
  'CPR',
  'Rohini',
  'Pitampura',
  'AIIMS',
  'Safdarjung',
  'emergency',
  'chahiye',
  'jaldi',
];

/**
 * Flow takes ISO 639-1 codes. A list of more than one lets it handle code-mixed speech
 * (Hinglish, Tanglish); a single code would force that one language.
 */
export function wisprLanguages(lang: string): string[] {
  const l = (lang || 'en').toLowerCase().slice(0, 2);
  if (l === 'en') return ['en', 'hi'];
  if (l === 'hi') return ['hi', 'en'];
  return [l, 'en'];
}

export function buildWisprBody(audioB64: string, lang: string, ctx: SttContext = {}) {
  const messages = (ctx.messages ?? [])
    .filter((m) => m.content?.trim())
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
  return {
    audio: audioB64,
    language: wisprLanguages(lang),
    context: {
      app: { name: `HelpMe${ctx.surface ? ` (${ctx.surface})` : ''}`, type: 'ai' as const },
      dictionary_context: MEDICAL_DICTIONARY,
      ...(ctx.screen ? { content_text: ctx.screen.slice(0, 2000) } : {}),
      ...(messages.length
        ? { conversation: { id: ctx.surface ?? 'helpme', participants: ['HelpMe'], messages } }
        : {}),
    },
  };
}

export class WisprError extends Error {
  constructor(
    readonly status: number,
    readonly detail: unknown,
  ) {
    super(`Wispr Flow STT failed (${status})`);
  }
}

export async function wisprTranscribe(audioB64: string, lang: string, ctx: SttContext = {}): Promise<SttResult> {
  const r = await fetch(`${config.wisprBaseUrl}/api`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.wisprApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(buildWisprBody(audioB64, lang, ctx)),
    signal: AbortSignal.timeout(20_000),
  });
  const data = (await r.json().catch(() => ({}))) as {
    text?: string;
    detected_language?: string;
    total_time?: number;
    detail?: unknown;
    error?: unknown;
  };
  if (!r.ok) throw new WisprError(r.status, data.error ?? data.detail ?? null);
  return {
    transcript: (data.text ?? '').trim(),
    detectedLanguage: data.detected_language ?? null,
    provider: 'wispr-flow',
    ms: data.total_time,
  };
}
