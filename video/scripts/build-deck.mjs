// Builds the pitch deck PDF: node scripts/build-deck.mjs  (or npm run deck)
//  1. QR codes for the live app, demo video, GitHub -> public/deck/qr-*.svg
//  2. Clean product screenshots from the demo video -> public/deck/shot-*.png
//  3. Renders the 20 PitchDeck slides               -> out/deck/slide-NN.png
//  4. Stitches them into a 16:9 PDF with real links -> ../docs/HelpMe-pitch-deck.pdf
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument, PDFName, PDFString } from 'pdf-lib';
import QRCode from 'qrcode';
import { AUTHOR, COLLEGE, GITHUB_URL, LINKS, START_URL, TOTAL_SLIDES, VIDEO_URL } from '../src/deck/data.ts';
import { GAP, SCENES, estimateSeconds } from '../src/script.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public', 'deck');
const outDir = path.join(root, 'out', 'deck');
const pdfPath = path.join(root, '..', 'docs', 'HelpMe-pitch-deck.pdf');
fs.mkdirSync(pub, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.dirname(pdfPath), { recursive: true });

/* 1 · QR codes */
for (const [name, url] of [
  ['qr-live', START_URL],
  ['qr-video', VIDEO_URL],
  ['qr-github', GITHUB_URL],
]) {
  const svg = await QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1f3626', light: '#ffffff' } });
  fs.writeFileSync(path.join(pub, `${name}.svg`), svg);
}
console.log('qr codes written');

/* 2 · screenshots: last calm moment of each feature scene (same timing rules as src/timeline.ts) */
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'voice-manifest.json'), 'utf8'));
const sceneEnd = {};
let at = 0;
for (const s of SCENES) {
  let t = s.lead;
  s.lines.forEach((l, i) => {
    if (i > 0) t += GAP;
    t += manifest[l.id]?.sec ?? estimateSeconds(l);
  });
  at += Math.max(s.minSec, t + s.tail);
  sceneEnd[s.id] = at;
}
const SHOTS = { 'shot-cleanup': 's04', 'shot-sos': 's05', 'shot-blood': 's06', 'shot-whatsapp': 's07', 'shot-pages': 's08', 'shot-map': 's09' };

let serveUrl = await bundle({ entryPoint: path.join(root, 'src', 'index.ts') });
const demo = await selectComposition({ serveUrl, id: 'HelpMeDemo', inputProps: { clean: true } });
for (const [name, id] of Object.entries(SHOTS)) {
  const frame = Math.round((sceneEnd[id] - 0.5) * 30);
  await renderStill({ composition: demo, serveUrl, frame, output: path.join(pub, `${name}.png`), scale: 0.5, inputProps: { clean: true } });
  console.log(`shot ${name} <- ${id} frame ${frame}`);
}

/* 3 · slides (re-bundle so the new public/deck files are included) */
serveUrl = await bundle({ entryPoint: path.join(root, 'src', 'index.ts') });
const deck = await selectComposition({ serveUrl, id: 'PitchDeck' });
const pngs = [];
for (let i = 0; i < TOTAL_SLIDES; i++) {
  const output = path.join(outDir, `slide-${String(i + 1).padStart(2, '0')}.png`);
  await renderStill({ composition: deck, serveUrl, frame: i, output, imageFormat: 'png' });
  pngs.push(output);
  console.log('slide', i + 1);
}

/* 4 · PDF: 960 × 540 pt pages (16:9), slide images at 2× for sharp text */
const pdf = await PDFDocument.create();
pdf.setTitle('HelpMe: Emergency help for India, one spoken sentence away');
pdf.setAuthor(`${AUTHOR}, ${COLLEGE}`);
pdf.setSubject('Pitch deck · India Runs on Voice (Scaler × Wispr) · Healthcare track');
pdf.setKeywords(['HelpMe', 'voice-first', 'emergency', 'India', 'Wispr Flow', 'healthcare']);
pdf.setCreator('Remotion + pdf-lib');
const PW = 960;
const PH = 540;
const k = PW / 1920;
for (let i = 0; i < pngs.length; i++) {
  const img = await pdf.embedPng(fs.readFileSync(pngs[i]));
  const page = pdf.addPage([PW, PH]);
  page.drawImage(img, { x: 0, y: 0, width: PW, height: PH });
  for (const l of LINKS.filter((x) => x.slide === i + 1)) {
    const rect = [l.x * k, PH - (l.y + l.h) * k, (l.x + l.w) * k, PH - l.y * k];
    const annot = pdf.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: rect,
      Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(l.url) },
    });
    const ref = pdf.context.register(annot);
    const annots = page.node.lookup(PDFName.of('Annots'));
    if (annots) annots.push(ref);
    else page.node.set(PDFName.of('Annots'), pdf.context.obj([ref]));
  }
}
fs.writeFileSync(pdfPath, await pdf.save());
console.log(`PDF: ${pdfPath} · ${pngs.length} pages · ${(fs.statSync(pdfPath).size / 1e6).toFixed(1)} MB`);
