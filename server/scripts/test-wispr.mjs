// Quick check that your Wispr Flow key works: sends a 16 kHz WAV to the Flow REST API.
// Run from the server folder:
//   node scripts/test-wispr.mjs path/to/speech.wav
// With no path on Windows, it first makes a sample WAV with the built-in speech engine:
// a messy emergency sentence with a filler and a self-correction, to show Flow cleaning it up.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
for (const f of [path.join(root, '.env'), path.join(root, 'server', '.env')]) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const KEY = process.env.WISPR_API_KEY;
const BASE = (process.env.WISPR_BASE_URL || 'https://platform-api.wisprflow.ai/api/v1/dash').replace(/\/$/, '');
if (!KEY) {
  console.error('WISPR_API_KEY missing in .env');
  process.exit(1);
}

let wavPath = process.argv[2];
if (!wavPath) {
  if (process.platform !== 'win32') {
    console.error('Pass a 16 kHz mono WAV file: node scripts/test-wispr.mjs speech.wav');
    process.exit(1);
  }
  wavPath = path.join(os.tmpdir(), 'helpme-wispr-sample.wav');
  const sentence = 'I need B positive blood, um, two units, at Rohini, no wait, Pitampura.';
  console.log('0) Making a sample WAV:', JSON.stringify(sentence));
  const ps = [
    'Add-Type -AssemblyName System.Speech',
    '$s = New-Object System.Speech.Synthesis.SpeechSynthesizer',
    '$f = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)',
    `$s.SetOutputToWaveFile('${wavPath.replace(/'/g, "''")}', $f)`,
    `$s.Speak('${sentence}')`,
    '$s.Dispose()',
  ].join('; ');
  execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
}

const audio = fs.readFileSync(wavPath).toString('base64');
console.log(`1) Wispr Flow STT on ${wavPath}`);
const started = Date.now();
const r = await fetch(`${BASE}/api`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    audio,
    language: ['en', 'hi'],
    context: {
      app: { name: 'HelpMe', type: 'ai' },
      dictionary_context: ['B positive', 'Rohini', 'Pitampura', 'blood bank', 'ambulance'],
    },
  }),
});
const out = await r.json().catch(() => ({}));
if (!r.ok) {
  console.error('   Failed', r.status, JSON.stringify(out));
  process.exit(1);
}
console.log('   Transcript:', out.text);
console.log('   Detected:', out.detected_language, `| ${out.total_time ?? '?'} ms server, ${Date.now() - started} ms round trip`);
console.log('\nWispr Flow is working. Start the app.');
