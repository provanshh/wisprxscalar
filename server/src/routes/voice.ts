/**
 * Voice proxy. All keys stay on the server.
 *
 *   GET  /api/voice/status -> { stt: 'wispr'|'gnani'|'browser', tts: 'gnani'|'browser', wispr, gnani }
 *   POST /api/voice/stt    JSON { audio: base64 16 kHz WAV, lang, context? }   (or raw audio/wav body, ?lang=)
 *                          -> { transcript, detectedLanguage, provider }
 *   POST /api/voice/tts    JSON { text, lang } -> audio/wav   (only when VOICE_TTS=gnani)
 *
 * Speech-to-text order: Wispr Flow (when API access is approved) -> Gnani Prisma (optional) -> browser Web Speech (default)
 * (the client uses the browser when status.stt is 'browser').
 * Speech output: the browser's own voice by default; Gnani Timbre only when VOICE_TTS=gnani.
 */
import express, { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { prismaTranscribe, timbreSpeak } from '../voice/gnani.js';
import { WisprError, wisprTranscribe, type SttContext, type SttResult } from '../voice/wispr.js';

export const voiceRouter = Router();

function sttProvider(): 'wispr' | 'gnani' | 'browser' {
  if (config.wisprApiKey) return 'wispr';
  if (config.gnaniApiKey) return 'gnani';
  return 'browser';
}

function ttsProvider(): 'gnani' | 'browser' {
  return config.voiceTts === 'gnani' && config.gnaniApiKey ? 'gnani' : 'browser';
}

voiceRouter.get('/status', (_req, res) => {
  res.json({
    stt: sttProvider(),
    tts: ttsProvider(),
    wispr: Boolean(config.wisprApiKey),
    gnani: Boolean(config.gnaniApiKey),
  });
});

const SttJson = z.object({
  audio: z.string().min(16),
  lang: z.string().max(10).default('en'),
  context: z
    .object({
      messages: z
        .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(2000) }))
        .max(20)
        .optional(),
      screen: z.string().max(4000).optional(),
      surface: z.string().max(40).optional(),
    })
    .optional(),
});

voiceRouter.post(
  '/stt',
  // JSON bodies are parsed by the router-level express.json; raw audio bodies are parsed here.
  express.raw({ type: (req) => !String(req.headers['content-type'] ?? '').includes('json'), limit: '12mb' }),
  async (req, res) => {
    const provider = sttProvider();
    if (provider === 'browser') {
      res.status(503).json({ error: 'No speech-to-text key on server (set WISPR_API_KEY)', fallback: 'browser' });
      return;
    }

    let wav: Buffer;
    let lang: string;
    let context: SttContext = {};
    if (Buffer.isBuffer(req.body)) {
      wav = req.body;
      lang = String(req.query.lang || 'en');
    } else {
      const parsed = SttJson.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Expected { audio: base64 WAV, lang, context? }' });
        return;
      }
      wav = Buffer.from(parsed.data.audio, 'base64');
      lang = parsed.data.lang;
      context = parsed.data.context ?? {};
    }
    if (!wav.length) {
      res.status(400).json({ error: 'Empty audio' });
      return;
    }

    let result: SttResult | null = null;
    if (provider === 'wispr') {
      try {
        result = await wisprTranscribe(wav.toString('base64'), lang, context);
      } catch (err) {
        const detail = err instanceof WisprError ? `${err.status} ${JSON.stringify(err.detail)}` : String(err);
        console.error('[voice/stt] Wispr Flow error', detail);
        if (!config.gnaniApiKey) {
          res.status(502).json({ error: 'Wispr Flow speech-to-text failed' });
          return;
        }
      }
    }
    if (!result) {
      try {
        result = await prismaTranscribe(wav, lang);
      } catch (err) {
        console.error('[voice/stt] Gnani fallback error', err);
        res.status(502).json({ error: 'Speech-to-text failed' });
        return;
      }
    }
    res.json(result);
  },
);

voiceRouter.post('/tts', async (req, res) => {
  if (ttsProvider() !== 'gnani') {
    res.status(503).json({ error: 'Server speech is off (VOICE_TTS=browser); the browser speaks replies', fallback: 'browser' });
    return;
  }
  const text = String(req.body?.text ?? '').trim().slice(0, 600);
  if (!text) {
    res.status(400).json({ error: 'Missing text' });
    return;
  }
  try {
    const out = await timbreSpeak(text, String(req.body?.lang ?? 'en'));
    res.setHeader('Content-Type', out.type);
    res.setHeader('X-Voice', out.voice);
    res.send(out.audio);
  } catch (err) {
    console.error('[voice/tts]', err);
    res.status(502).json({ error: 'TTS failed' });
  }
});
