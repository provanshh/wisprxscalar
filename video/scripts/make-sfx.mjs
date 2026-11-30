// Synthesises every sound effect and the music bed as 16-bit mono WAVs in public/sfx/.
// No samples or licences needed; run: npm run sfx  (also runs before studio/render).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 44100;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sfx');
fs.mkdirSync(OUT, { recursive: true });

/* ---------- helpers ---------- */
let seed = 12345;
const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1; // deterministic noise
const buf = (sec) => new Float32Array(Math.round(sec * SR));
const TAU = Math.PI * 2;

function lowpass(x, cutoffAt) {
  const y = new Float32Array(x.length);
  let prev = 0;
  for (let i = 0; i < x.length; i++) {
    const fc = typeof cutoffAt === 'function' ? cutoffAt(i / SR) : cutoffAt;
    const a = 1 - Math.exp((-TAU * fc) / SR);
    prev += a * (x[i] - prev);
    y[i] = prev;
  }
  return y;
}
function highpass(x, fc) {
  const lp = lowpass(x, fc);
  return x.map((v, i) => v - lp[i]);
}
function normalize(x, peak = 0.89) {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < x.length; i++) x[i] = (x[i] / m) * peak;
  return x;
}
function fadeEdges(x, ms = 4) {
  const n = Math.min(x.length / 2, Math.round((ms / 1000) * SR));
  for (let i = 0; i < n; i++) {
    x[i] *= i / n;
    x[x.length - 1 - i] *= i / n;
  }
  return x;
}
function writeWav(name, x, { peak = 0.89, fade = true } = {}) {
  normalize(x, peak);
  if (fade) fadeEdges(x);
  const data = Buffer.alloc(x.length * 2);
  for (let i = 0; i < x.length; i++) data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, `${name}.wav`), Buffer.concat([h, data]));
}
/** add a decaying tone into x at time t0 */
function tone(x, t0, freq, dur, { amp = 1, decay = 6, attack = 0.004, partials = [[1, 1]], glideTo } = {}) {
  const s0 = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  let phase = partials.map(() => 0);
  for (let i = 0; i < n && s0 + i < x.length; i++) {
    const t = i / SR;
    const f = glideTo ? freq * Math.pow(glideTo / freq, t / dur) : freq;
    const env = Math.min(1, t / attack) * Math.exp(-decay * t);
    let v = 0;
    partials.forEach(([mult, a], k) => {
      phase[k] += (TAU * f * mult) / SR;
      v += Math.sin(phase[k]) * a;
    });
    x[s0 + i] += v * env * amp;
  }
}
function noiseBurst(x, t0, dur, { amp = 1, decay = 30, attack = 0.001 } = {}) {
  const s0 = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  for (let i = 0; i < n && s0 + i < x.length; i++) {
    const t = i / SR;
    x[s0 + i] += rand() * Math.min(1, t / attack) * Math.exp(-decay * t) * amp;
  }
}

/* ---------- effects ---------- */

// whoosh: band of noise sweeping up then down
{
  const d = 0.6;
  const x = buf(d).map(() => rand());
  const y = lowpass(highpass(x, 250), (t) => 400 + 3800 * Math.sin(Math.PI * Math.min(1, t / d)));
  for (let i = 0; i < y.length; i++) y[i] *= Math.pow(Math.sin(Math.PI * (i / y.length)), 1.6);
  writeWav('whoosh', y, { peak: 0.8 });
}
// pop: quick pitched blip
{
  const x = buf(0.16);
  tone(x, 0, 950, 0.16, { decay: 28, glideTo: 320 });
  noiseBurst(x, 0, 0.01, { amp: 0.2, decay: 400 });
  writeWav('pop', x, { peak: 0.75 });
}
// tap: UI click
{
  const x = buf(0.06);
  tone(x, 0, 2100, 0.05, { decay: 90 });
  noiseBurst(x, 0, 0.02, { amp: 0.5, decay: 300 });
  writeWav('tap', highpass(x, 600), { peak: 0.6 });
}
// tick: softer checklist tick
{
  const x = buf(0.08);
  tone(x, 0, 1760, 0.08, { decay: 55, partials: [[1, 1], [2, 0.25]] });
  writeWav('tick', x, { peak: 0.5 });
}
// ding: bell with inharmonic partials
{
  const x = buf(1.4);
  tone(x, 0, 1046.5, 1.4, { decay: 3.2, partials: [[1, 1], [2.76, 0.45], [5.4, 0.2], [8.93, 0.08]] });
  writeWav('ding', x, { peak: 0.6 });
}
// success: two-note rising chime
{
  const x = buf(1.0);
  const bell = [[1, 1], [2, 0.3], [3, 0.12]];
  tone(x, 0, 783.99, 0.6, { decay: 5, partials: bell });
  tone(x, 0.13, 1174.66, 0.85, { decay: 4, partials: bell });
  writeWav('success', x, { peak: 0.6 });
}
// notify: friendly two-tone message ping
{
  const x = buf(0.6);
  tone(x, 0, 987.77, 0.3, { decay: 12, partials: [[1, 1], [2, 0.2]] });
  tone(x, 0.11, 1318.51, 0.45, { decay: 9, partials: [[1, 1], [2, 0.2]] });
  writeWav('notify', x, { peak: 0.6 });
}
// heartbeat: lub-dub
{
  const x = buf(0.9);
  for (const [t0, a] of [[0, 1], [0.24, 0.75]]) {
    tone(x, t0, 70, 0.25, { amp: a, decay: 16, glideTo: 42, attack: 0.008 });
    noiseBurst(x, t0, 0.04, { amp: 0.08 * a, decay: 60 });
  }
  writeWav('heartbeat', lowpass(x, 400), { peak: 0.9 });
}
// typing: irregular key clicks
{
  const d = 1.8;
  const x = buf(d);
  let t = 0.02;
  while (t < d - 0.05) {
    const amp = 0.6 + Math.abs(rand()) * 0.4;
    noiseBurst(x, t, 0.03, { amp, decay: 220 });
    tone(x, t, 2600 + rand() * 600, 0.02, { amp: amp * 0.3, decay: 250 });
    t += 0.07 + Math.abs(rand()) * 0.09;
  }
  writeWav('typing', highpass(x, 900), { peak: 0.55 });
}
// error: two low buzzes
{
  const x = buf(0.42);
  for (const t0 of [0, 0.2]) {
    const s0 = Math.round(t0 * SR);
    for (let i = 0; i < 0.16 * SR; i++) {
      const t = i / SR;
      const sq = Math.sign(Math.sin(TAU * 150 * t)) * 0.6 + Math.sin(TAU * 300 * t) * 0.4;
      x[s0 + i] += sq * Math.min(1, t / 0.005) * Math.exp(-6 * t);
    }
  }
  writeWav('error', lowpass(x, 1800), { peak: 0.5 });
}
// riser: rising tone + noise into a reveal
{
  const d = 1.6;
  const x = buf(d);
  let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR;
    const f = 180 * Math.pow(1400 / 180, t / d);
    ph += (TAU * f) / SR;
    const env = Math.pow(t / d, 2);
    x[i] = (Math.sin(ph) * 0.5 + rand() * 0.35) * env;
  }
  writeWav('riser', lowpass(x, (t) => 600 + 5000 * (t / d)), { peak: 0.6 });
}
// siren: soft two-tone (kept gentle, not alarming)
{
  const d = 1.7;
  const x = buf(d);
  let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR;
    const f = Math.floor(t / 0.42) % 2 === 0 ? 760 : 980;
    ph += (TAU * f) / SR;
    const tri = (2 / Math.PI) * Math.asin(Math.sin(ph));
    x[i] = tri * Math.min(1, t / 0.08) * Math.min(1, (d - t) / 0.3);
  }
  writeWav('siren', lowpass(x, 2500), { peak: 0.35 });
}
// strike: marker scratch for crossing out words
{
  const d = 0.22;
  const x = buf(d).map(() => rand());
  const y = lowpass(highpass(x, 1500), 6000);
  for (let i = 0; i < y.length; i++) y[i] *= Math.sin(Math.PI * (i / y.length)) * (0.7 + 0.3 * Math.sin(TAU * 38 * (i / SR)));
  writeWav('strike', y, { peak: 0.45 });
}
// sonar: radar ping with a short echo
{
  const x = buf(1.3);
  tone(x, 0, 1180, 1.0, { decay: 4.5, partials: [[1, 1], [2, 0.1]] });
  tone(x, 0.32, 1180, 0.9, { amp: 0.3, decay: 5 });
  writeWav('sonar', x, { peak: 0.5 });
}
// impact: deep hit for title cards
{
  const x = buf(1.0);
  tone(x, 0, 90, 1.0, { decay: 5, glideTo: 38, attack: 0.002 });
  noiseBurst(x, 0, 0.3, { amp: 0.35, decay: 14 });
  writeWav('impact', lowpass(x, 900), { peak: 0.9 });
}

/* ---------- music bed: 9.6 s seamless loop at 100 BPM (Am - F - C - G) ---------- */
{
  const d = 9.6;
  const N = Math.round(d * SR);
  const x = new Float32Array(N);
  const beat = 0.6;
  const chords = [
    [220.0, 261.63, 329.63], // Am
    [174.61, 220.0, 261.63], // F
    [196.0, 261.63, 329.63], // C (inversion)
    [196.0, 246.94, 293.66], // G
  ];
  const seg = d / chords.length;
  const ov = 0.5; // crossfade seconds
  chords.forEach((notes, c) => {
    const start = c * seg - ov / 2;
    const len = seg + ov;
    for (let i = 0; i < len * SR; i++) {
      const t = i / SR;
      const w = Math.sin(Math.PI * Math.min(1, t / ov) * 0.5) * Math.sin(Math.PI * Math.min(1, (len - t) / ov) * 0.5);
      let v = 0;
      for (const f of notes) {
        v += Math.sin(TAU * f * t) * 0.5 + Math.sin(TAU * f * 1.003 * t) * 0.35 + Math.sin(TAU * f * 2 * t) * 0.06;
        v += Math.sin(TAU * (f / 2) * t) * 0.12; // low octave
      }
      const idx = (Math.round((start + t) * SR) % N + N) % N;
      x[idx] += v * w * 0.22;
    }
  });
  // soft pulse: kick on 1 and 3, shaker on off-beats, gentle arpeggio pluck
  const pulse = new Float32Array(N);
  for (let b = 0; b < 16; b++) {
    const t0 = b * beat;
    if (b % 2 === 0) tone(pulse, t0, 62, 0.35, { amp: 0.9, decay: 11, glideTo: 40, attack: 0.003 });
    noiseBurst(pulse, t0 + beat / 2, 0.05, { amp: 0.12, decay: 70 });
    const chord = chords[Math.floor(b / 4)];
    tone(pulse, t0, chord[b % 3] * 2, 0.5, { amp: 0.16, decay: 7, partials: [[1, 1], [2, 0.2]] });
  }
  for (let i = 0; i < N; i++) x[i] += pulse[i];
  writeWav('bed', lowpass(x, 3200), { peak: 0.7, fade: false });
}

console.log(`sfx written to ${OUT}:`, fs.readdirSync(OUT).join(', '));
