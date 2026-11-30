/**
 * Gnani (api.vachana.ai): OPTIONAL fallback only.
 *   - Prisma STT is used when Wispr Flow is not configured or fails.
 *   - Timbre TTS is used only when VOICE_TTS=gnani; otherwise the browser speaks.
 * Docs: https://docs.gnani.ai/api/introduction/quick-start   Auth header: X-API-Key-ID
 */
import { config } from '../config.js';
import { MEDICAL_DICTIONARY, type SttResult } from './wispr.js';

/** Prisma accepts 1-4 comma-separated codes on v3.0, which handles Hinglish well. */
function prismaLanguageFor(lang: string): string {
  if (config.gnaniSttLanguage) return config.gnaniSttLanguage;
  const l = (lang || 'en').toLowerCase();
  if (l.startsWith('hi')) return 'hi-IN,en-IN';
  if (l.startsWith('en')) return 'en-IN,hi-IN';
  return `${l.slice(0, 2)}-IN,en-IN`;
}

/** Timbre v2.5 voices are tied to one language. */
function timbreVoiceFor(lang: string): { voice: string; language: string } {
  const l = (lang || 'en').toLowerCase();
  if (l === 'hi-en' || l === 'hinglish') return { voice: config.gnaniVoiceHinglish, language: 'hi-en' };
  if (l.startsWith('hi')) return { voice: config.gnaniVoiceHi, language: 'hi-IN' };
  return { voice: config.gnaniVoiceEn, language: 'en-IN' };
}

function callPrisma(wav: Buffer, language: string, withKeyterms: boolean) {
  const form = new FormData();
  form.append('audio_file', new Blob([new Uint8Array(wav)], { type: 'audio/wav' }), 'speech.wav');
  form.append('model', config.gnaniSttModel);
  form.append('language_code', language);
  if (withKeyterms) form.append('keyterms', JSON.stringify(MEDICAL_DICTIONARY.slice(0, 20)));
  return fetch(`${config.gnaniBaseUrl}/stt/v3`, {
    method: 'POST',
    headers: { 'X-API-Key-ID': config.gnaniApiKey },
    body: form,
    signal: AbortSignal.timeout(20_000),
  });
}

export async function prismaTranscribe(wav: Buffer, lang: string): Promise<SttResult> {
  const language = prismaLanguageFor(lang);
  let r = await callPrisma(wav, language, true);
  // If keyterms are rejected, retry plain once.
  if (r.status === 400) r = await callPrisma(wav, language, false);
  const data = (await r.json().catch(() => ({}))) as {
    success?: boolean;
    transcript?: string;
    detected_language_code?: string;
  };
  if (!r.ok || data.success === false) throw new Error(`Gnani Prisma failed (${r.status})`);
  return {
    transcript: (data.transcript ?? '').trim(),
    detectedLanguage: data.detected_language_code ?? null,
    provider: 'gnani-prisma',
  };
}

export async function timbreSpeak(text: string, lang: string): Promise<{ audio: Buffer; type: string; voice: string }> {
  const { voice, language } = timbreVoiceFor(lang);
  const r = await fetch(`${config.gnaniBaseUrl}/api/v1/tts/inference`, {
    method: 'POST',
    headers: { 'X-API-Key-ID': config.gnaniApiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      voice,
      model: config.gnaniTtsModel,
      language,
      speed: 1.0,
      audio_config: { sample_rate: 24000, num_channels: 1, sample_width: 2, encoding: 'linear_pcm', container: 'wav' },
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!r.ok) {
    const body = await r.text().catch(() => '');
    throw new Error(`Gnani Timbre failed (${r.status}): ${body.slice(0, 200)}`);
  }
  return {
    audio: Buffer.from(await r.arrayBuffer()),
    type: r.headers.get('content-type') || 'audio/wav',
    voice,
  };
}
