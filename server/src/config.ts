import { config as loadEnv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
loadEnv({ path: path.join(root, '.env') });
loadEnv({ path: path.join(root, 'server', '.env') });

/** A value from the environment; empty strings fall back to the default (so a copied .env.example is safe). */
function env(name: string, fallback = ''): string {
  const v = process.env[name]?.trim();
  return v ? v : fallback;
}

/** A secret: unset, empty or an obvious placeholder ("your-key", "<key>", "changeme", "xxx") counts as "not set". */
function secret(name: string): string {
  const v = env(name);
  return /^(your[-_ ]|<|changeme|placeholder|xxx|todo)/i.test(v) ? '' : v;
}

function bool(v: string, fallback = false): boolean {
  if (!v) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(v.toLowerCase());
}

export const config = {
  port: Number(env('PORT', '4001')),
  /** Built web app to serve from the same port (set in Docker; `dist/` in production). */
  staticDir: env('STATIC_DIR', process.env.NODE_ENV === 'production' ? path.join(root, 'dist') : ''),
  databaseUrl: env('DATABASE_URL'),
  overpassEndpoints: env(
    'OVERPASS_ENDPOINTS',
    'https://overpass-api.de/api/interpreter,https://maps.mail.ru/osm/tools/overpass/api/interpreter,https://overpass.kumi.systems/api/interpreter,https://overpass.private.coffee/api/interpreter',
  )
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  placesRefreshDays: Number(env('PLACES_REFRESH_DAYS', '7')),
  enableMappls: bool(env('ENABLE_MAPPLS'), false),
  enableGoogle: bool(env('ENABLE_GOOGLE'), false),
  mapplsClientId: secret('MAPPLS_CLIENT_ID'),
  mapplsClientSecret: secret('MAPPLS_CLIENT_SECRET'),
  googlePlacesApiKey: secret('GOOGLE_PLACES_API_KEY'),
  mapboxToken: secret('VITE_MAPBOX_TOKEN') || secret('MAPBOX_TOKEN'),
  // Wispr Flow voice interface API (approval-only access). Used first when a key is set. Server-only.
  // Docs: https://api-docs.wisprflow.ai
  wisprApiKey: secret('WISPR_API_KEY'),
  wisprBaseUrl: env('WISPR_BASE_URL', 'https://platform-api.wisprflow.ai/api/v1/dash').replace(/\/$/, ''),
  // Who speaks replies: 'browser' (default, Web Speech) or 'gnani' (Timbre, needs GNANI_API_KEY).
  voiceTts: env('VOICE_TTS', 'browser').toLowerCase(),
  // Gnani (Prisma STT + Timbre TTS): optional fallback only. Server-only.
  gnaniApiKey: secret('GNANI_API_KEY'),
  gnaniBaseUrl: env('GNANI_BASE_URL', 'https://api.vachana.ai').replace(/\/$/, ''),
  gnaniSttModel: env('GNANI_STT_MODEL', 'prisma-v3.0'),
  gnaniSttLanguage: env('GNANI_STT_LANGUAGE'),
  gnaniTtsModel: env('GNANI_TTS_MODEL', 'timbre-v2.5'),
  gnaniVoiceHi: env('GNANI_VOICE_HI', 'Nalini'),
  gnaniVoiceEn: env('GNANI_VOICE_EN', 'Devika'),
  gnaniVoiceHinglish: env('GNANI_VOICE_HINGLISH', 'Poorvi'),
  userAgent: 'HelpMe/0.1 (emergency medical help; contact: helpme@local)',
};
