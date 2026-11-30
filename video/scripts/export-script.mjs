// Writes VOICEOVER_SCRIPT.md from src/script.ts (Node 22.6+ runs the .ts file directly).
// Paste-ready: each line is its own block with only the words to paste, grouped by voice.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECORDING_ORDER, SCENES, estimateSeconds } from '../src/script.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VOICE = {
  narrator: 'Voice 1: NARRATOR (warm, confident Indian English)',
  user: 'Voice 2: CALLER (young Indian voice, Hinglish/Hindi, panicked)',
  agent: 'Voice 3: HELPME AGENT (calm, kind Indian female voice, Hinglish)',
};

const all = SCENES.flatMap((s) => s.lines);
const total = Math.round(all.reduce((a, l) => a + estimateSeconds(l), 0) + SCENES.reduce((a, s) => a + s.lead + s.tail, 0) + all.length * 0.3);

let md = `# HelpMe demo video: voiceover (copy, paste, download)

19 lines, about ${total} seconds in the video. Model: **Eleven Multilingual v2**.

**How:** pick the voice, copy one block, paste it into ElevenLabs, generate, download. Do them **in this order (1 → 19)**. No need to rename the files: send me all 19 downloads and I match them by order. If you redo a line, delete the old download.
`;

let current = '';
RECORDING_ORDER.forEach((l, i) => {
  if (l.speaker !== current) {
    current = l.speaker;
    md += `\n## ${VOICE[l.speaker]}\n`;
  }
  md += `\n**${i + 1}.** (${l.id}.mp3)\n\n\`\`\`text\n${l.tts}\n\`\`\`\n`;
});

md += `\n---\n\nWords, timing and captions come from \`video/src/script.ts\` (run \`npm run script:export\` to rebuild this file).\n`;

fs.writeFileSync(path.join(root, 'VOICEOVER_SCRIPT.md'), md);
console.log(`VOICEOVER_SCRIPT.md written: ${all.length} lines, ~${total} s`);
