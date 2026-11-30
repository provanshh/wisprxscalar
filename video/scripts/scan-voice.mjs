// Reads public/voice/<line-id>.(mp3|wav|m4a) and writes their real lengths to src/voice-manifest.json.
// The timeline (src/timeline.ts) uses these to fit every scene to the recorded audio.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public', 'voice');
const out = path.join(root, 'src', 'voice-manifest.json');
const manifest = {};

if (fs.existsSync(dir)) {
  for (const f of fs.readdirSync(dir).sort()) {
    const m = f.match(/^(.+)\.(mp3|wav|m4a)$/i);
    if (!m) continue;
    const file = path.join(dir, f);
    const sec = Number(
      execFileSync('npx', ['remotion', 'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
        cwd: root,
        shell: process.platform === 'win32',
        encoding: 'utf8',
      }).trim(),
    );
    if (Number.isFinite(sec) && sec > 0) manifest[m[1]] = { file: `voice/${f}`, sec: Math.round(sec * 100) / 100 };
  }
}

fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + '\n');
console.log(`voice-manifest.json: ${Object.keys(manifest).length} line(s)`, manifest);
