// Reads public/voice/*.(mp3|wav|m4a) and writes their real lengths to src/voice-manifest.json.
// The timeline (src/timeline.ts) uses these to fit every scene to the recorded audio.
//
// Files can be named by line id (e.g. 04a-user.mp3) or keep ElevenLabs' own names: unnamed files
// are sorted by name (ElevenLabs names start with a timestamp), then by modified time, and matched to
// the lines still missing, in RECORDING_ORDER (the order of VOICEOVER_SCRIPT.md). They are renamed.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECORDING_ORDER } from '../src/script.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public', 'voice');
const out = path.join(root, 'src', 'voice-manifest.json');
const AUDIO = /\.(mp3|wav|m4a)$/i;
fs.mkdirSync(dir, { recursive: true });

const ids = new Set(RECORDING_ORDER.map((l) => l.id));
const files = fs.readdirSync(dir).filter((f) => AUDIO.test(f));
const named = new Set(files.filter((f) => ids.has(f.replace(AUDIO, ''))).map((f) => f.replace(AUDIO, '')));
const unnamed = files
  .filter((f) => !ids.has(f.replace(AUDIO, '')))
  .sort((a, b) => a.localeCompare(b) || fs.statSync(path.join(dir, a)).mtimeMs - fs.statSync(path.join(dir, b)).mtimeMs);
const missing = RECORDING_ORDER.filter((l) => !named.has(l.id));

if (unnamed.length) {
  if (unnamed.length !== missing.length) {
    console.error(`Found ${unnamed.length} unnamed file(s) but ${missing.length} line(s) are missing; not guessing.`);
    console.error('Missing lines:', missing.map((l) => l.id).join(', '));
    console.error('Unnamed files:', unnamed.join(', '));
    process.exit(1);
  }
  unnamed.forEach((f, i) => {
    const target = `${missing[i].id}${path.extname(f).toLowerCase()}`;
    fs.renameSync(path.join(dir, f), path.join(dir, target));
    console.log(`  ${f}  ->  ${target}   "${missing[i].text.slice(0, 50)}"`);
  });
}

/** Loudness of a clip (decoded to 8 kHz mono) → a gain that brings every voice to a similar level. */
const TARGET_RMS = 0.075;
function gainFor(file) {
  const tmp = path.join(root, 'out', '.voice-level.wav');
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  execSync(`npx remotion ffmpeg -hide_banner -v error -y -i "${file}" -ac 1 -ar 8000 -c:a pcm_s16le "${tmp}"`, { cwd: root });
  const pcm = fs.readFileSync(tmp).subarray(44);
  fs.rmSync(tmp);
  let peak = 0;
  let sum = 0;
  let n = 0;
  for (let i = 0; i + 1 < pcm.length; i += 2) {
    const v = Math.abs(pcm.readInt16LE(i)) / 32768;
    peak = Math.max(peak, v);
    if (v > 0.01) {
      sum += v * v; // ignore silence so pauses don't skew the level
      n++;
    }
  }
  const rms = n ? Math.sqrt(sum / n) : TARGET_RMS;
  const gain = Math.min(TARGET_RMS / rms, 0.97 / Math.max(peak, 0.01), 2);
  return Math.round(Math.max(0.4, gain) * 100) / 100;
}

const manifest = {};
for (const f of fs.readdirSync(dir).sort()) {
  const id = f.replace(AUDIO, '');
  if (!AUDIO.test(f) || !ids.has(id)) continue;
  const file = path.join(dir, f);
  const sec = Number(execSync(`npx remotion ffprobe -v error -show_entries format=duration -of csv=p=0 "${file}"`, { cwd: root, encoding: 'utf8' }).trim());
  if (Number.isFinite(sec) && sec > 0) manifest[id] = { file: `voice/${f}`, sec: Math.round(sec * 100) / 100, gain: gainFor(file) };
}

fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n');
const have = Object.keys(manifest).length;
console.log(`voice-manifest.json: ${have}/${RECORDING_ORDER.length} line(s)`);
if (have < RECORDING_ORDER.length) console.log('Still missing:', RECORDING_ORDER.filter((l) => !manifest[l.id]).map((l) => l.id).join(', '));
