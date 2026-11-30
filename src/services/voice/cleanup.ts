/**
 * Transcript clean-up: turns panicked speech into what the person meant, before the agent reads it.
 *
 * The same idea as Wispr Flow's auto-edits, done locally so it works with any speech engine
 * (the browser's Web Speech API today; Wispr Flow's API once access is approved):
 *   - drops fillers            "um", "uh", "hmm", "you know", a leading "matlab" / "haan toh"
 *   - applies self-corrections "Rohini mein, nahi nahi, Pitampura" -> "Pitampura mein"
 *                              "B positive nahi nahi O negative"    -> "O negative"
 *                              "do units, no wait, teen units"      -> "teen units"
 *   - collapses stutters       "mujhe mujhe blood"                  -> "mujhe blood"
 *
 * Works with or without punctuation (browser recognition usually returns none) and in
 * Hindi (Devanagari), English and Hinglish. Plain sentences come back unchanged.
 */

export interface CleanResult {
  /** What the agent should read. */
  text: string;
  /** What the speech engine heard. */
  raw: string;
  /** Filler words that were dropped. */
  fillers: string[];
  /** Self-corrections that were applied, e.g. { from: 'Rohini', to: 'Pitampura' }. */
  corrections: { from: string; to: string }[];
  changed: boolean;
}

type Tok = { w: string; p: string };

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{M}\p{N}+\-]/gu, '');

const FILLERS = new Set(['um', 'umm', 'ummm', 'uh', 'uhh', 'uhm', 'erm', 'hmm', 'hmmm', 'mm', 'mmm', 'ah', 'aah', 'अं', 'उम', 'उम्म', 'हम्म']);
const MID_FILLERS: string[][] = [['you', 'know']];
/** Only fillers at the start of a sentence; mid-sentence they can carry meaning. */
const LEADING_FILLERS: string[][] = [
  ['haan', 'toh'],
  ['haan', 'to'],
  ['accha', 'toh'],
  ['acha', 'toh'],
  ['matlab'],
  ['basically'],
  ['so'],
  ['toh'],
  ['मतलब'],
  ['हां', 'तो'],
];

/** Markers that always mean "scratch that". */
const STRONG: string[][] = [
  ['nahi', 'nahi'],
  ['nahin', 'nahin'],
  ['nai', 'nai'],
  ['no', 'no'],
  ['no', 'wait'],
  ['nahi', 'wait'],
  ['नहीं', 'नहीं'],
  ['नही', 'नही'],
];
/** A single "nahi," / "no," counts only when it is set off by a comma ("Rohini, nahi, Pitampura"). */
const COMMA_SINGLE = new Set(['nahi', 'nahin', 'no', 'नहीं']);
/** Markers that are corrections only when the replaced thing is clear (a blood group, a number, a repeated word). */
const WEAK: string[][] = [
  ['i', 'mean'],
  ['mera', 'matlab'],
  ['मेरा', 'मतलब'],
  ['sorry'],
];

/** Postpositions stay attached to the corrected word: "Rohini mein" -> "Pitampura mein". */
const POST = new Set(['mein', 'me', 'mei', 'ke', 'ki', 'ka', 'paas', 'pass', 'se', 'par', 'pe', 'ko', 'tak', 'near', 'at', 'in', 'to', 'में', 'के', 'की', 'का', 'पास', 'से', 'पर', 'पे', 'को', 'तक']);
/** Words that are never the thing being corrected. */
const STOP = new Set(['hai', 'hain', 'tha', 'thi', 'chahiye', 'please', 'plz', 'ji', 'the', 'a', 'an', 'है', 'हैं', 'चाहिए', 'जी']);

const NUMBERS = new Set([
  'ek', 'do', 'teen', 'char', 'chaar', 'paanch', 'panch', 'chhe', 'che', 'saat', 'aath', 'nau', 'das',
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'एक', 'दो', 'तीन', 'चार', 'पांच', 'पाँच',
]);
const isNum = (t: Tok | undefined) => !!t && (NUMBERS.has(norm(t.w)) || /^\d+$/.test(norm(t.w)));

const GROUP = new Set(['a', 'b', 'ab', 'o', 'ए', 'बी', 'ओ', 'एबी']);
const SIGN = new Set(['positive', 'negative', 'pos', 'neg', '+', '-', '+ve', '-ve', 'plus', 'minus', 'पॉजिटिव', 'पॉज़िटिव', 'नेगेटिव']);
/** Length (1 or 2 tokens) of a blood group starting at i, or 0. */
function bloodAt(toks: Tok[], i: number): number {
  const a = toks[i] ? norm(toks[i].w) : '';
  if (!a) return 0;
  if (/^(a|b|ab|o)(\+|-)(ve)?$/.test(a) || /^(a|b|ab|o)(positive|negative)$/.test(a)) return 1;
  if (GROUP.has(a) && toks[i + 1] && SIGN.has(norm(toks[i + 1].w))) return 2;
  return 0;
}

function tokenize(text: string): Tok[] {
  const out: Tok[] = [];
  for (const piece of text.trim().split(/\s+/)) {
    if (!piece) continue;
    const m = piece.match(/^(.*?)([,.;:!?।…]+)$/u);
    const w = m ? m[1] : piece;
    const p = m ? m[2] : '';
    if (!w) {
      if (out.length) out[out.length - 1].p += p;
      continue;
    }
    out.push({ w, p });
  }
  return out;
}

function render(toks: Tok[]): string {
  return toks
    .map((t) => t.w + t.p)
    .join(' ')
    .replace(/([,;:])+(?=\s*[,.;:!?।]|\s*$)/g, '')
    .replace(/^[\s,.;:!?।]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const seqAt = (toks: Tok[], i: number, seq: string[]) => seq.every((s, k) => toks[i + k] && norm(toks[i + k].w) === s);
const sentenceStart = (toks: Tok[], i: number) => i === 0 || /[.!?।]/.test(toks[i - 1].p);

function dropFillers(toks: Tok[], removed: string[]): Tok[] {
  let out = toks;
  for (let guard = 0; guard < 20; guard++) {
    let hit = -1;
    let len = 0;
    for (let i = 0; i < out.length && hit < 0; i++) {
      if (FILLERS.has(norm(out[i].w))) [hit, len] = [i, 1];
      else {
        const mid = MID_FILLERS.find((s) => seqAt(out, i, s));
        const lead = sentenceStart(out, i) ? LEADING_FILLERS.find((s) => seqAt(out, i, s)) : undefined;
        const seq = mid ?? lead;
        // a leading filler must not be the whole sentence ("so" alone, "toh" alone)
        if (seq && out.length > i + seq.length) [hit, len] = [i, seq.length];
      }
    }
    if (hit < 0) break;
    removed.push(out.slice(hit, hit + len).map((t) => t.w).join(' '));
    const endP = out[hit + len - 1].p;
    out = [...out.slice(0, hit), ...out.slice(hit + len)];
    // keep a sentence end ("... hai um." -> "... hai.")
    if (/[.!?।]/.test(endP) && hit > 0 && !out[hit - 1].p) out[hit - 1] = { ...out[hit - 1], p: endP };
  }
  return out;
}

type Fix = { toks: Tok[]; from: string; to: string };

/** Put `repl` where before[start, start+len) was, then add what is left of the correction. */
function splice(before: Tok[], start: number, len: number, repl: Tok[], rest: Tok[]): Fix {
  const tail = before.slice(start + len).map((t) => ({ ...t }));
  // the rest of the correction often repeats what followed ("units", "mein"): skip the repeat
  let k = 0;
  while (k < rest.length && k < tail.length && norm(rest[k].w) === norm(tail[k].w)) {
    tail[k].p = rest[k].p; // the comma before the marker belonged to the mistake, not the correction
    k++;
  }
  const newRepl = repl.map((t) => ({ ...t }));
  const oldP = before[start + len - 1]?.p ?? '';
  if (newRepl.length && !newRepl[newRepl.length - 1].p && oldP && tail.length === 0) newRepl[newRepl.length - 1].p = oldP;
  return {
    toks: [...before.slice(0, start), ...newRepl, ...tail, ...rest.slice(k)],
    from: before.slice(start, start + len).map((t) => t.w).join(' '),
    to: repl.map((t) => t.w).join(' '),
  };
}

function correct(before: Tok[], after: Tok[], strong: boolean): Fix | null {
  if (!before.length || !after.length) return null;

  // 1. a blood group replaces the last blood group
  const bAfter = bloodAt(after, 0);
  if (bAfter) {
    for (let i = before.length - 1; i >= 0; i--) {
      const n = bloodAt(before, i);
      if (n) return splice(before, i, n, after.slice(0, bAfter), after.slice(bAfter));
    }
  }

  // 2. a number replaces the last number
  if (isNum(after[0])) {
    for (let i = before.length - 1; i >= 0; i--) {
      if (isNum(before[i])) return splice(before, i, 1, after.slice(0, 1), after.slice(1));
    }
  }

  // 3. a shared word anchors the replacement: "Saroj hospital, nahi, AIIMS hospital"
  for (let k = 1; k < Math.min(after.length, 4); k++) {
    const a = norm(after[k].w);
    if (!a || STOP.has(a) || POST.has(a)) continue;
    for (let j = before.length - 1; j >= Math.max(0, before.length - 4); j--) {
      if (norm(before[j].w) === a && j - k >= 0) return splice(before, j - k, k + 1, after.slice(0, k + 1), after.slice(k + 1));
    }
  }

  if (!strong) return null;

  // trailing postpositions / stop words of `before` stay where they are
  let q = before.length;
  while (q > 0 && (POST.has(norm(before[q - 1].w)) || STOP.has(norm(before[q - 1].w)))) q--;
  if (q === 0) return null;

  // 4. short comma-separated phrase: "…, Rohini mein, nahi nahi, Pitam Pura"
  if (before[before.length - 1].p.includes(',')) {
    let s = before.length - 1;
    while (s > 0 && !before[s - 1].p) s--;
    if (before.length - s <= 3 && s < q) {
      const e = after.findIndex((t) => t.p);
      const seg = e === -1 ? after : after.slice(0, e + 1);
      let r = seg.length;
      while (r > 1 && POST.has(norm(seg[r - 1].w))) r--;
      return splice(before, s, q - s, seg.slice(0, r), [...seg.slice(r), ...after.slice(seg.length)]);
    }
  }

  // 5. otherwise the last real word is replaced by the first word of the correction
  const head = norm(after[0].w);
  if (!head || POST.has(head) || STOP.has(head)) return null;
  return splice(before, q - 1, 1, after.slice(0, 1), after.slice(1));
}

function applyCorrections(toks: Tok[], fixes: { from: string; to: string }[]): Tok[] {
  let out = toks;
  let from = 0;
  for (let guard = 0; guard < 6; guard++) {
    let m = -1;
    let len = 0;
    let strong = true;
    for (let i = Math.max(from, 0); i < out.length && m < 0; i++) {
      const s = STRONG.find((seq) => seqAt(out, i, seq));
      const w = WEAK.find((seq) => seqAt(out, i, seq));
      if (s) [m, len, strong] = [i, s.length, true];
      else if (i > 0 && COMMA_SINGLE.has(norm(out[i].w)) && out[i].p.includes(',')) [m, len, strong] = [i, 1, true];
      else if (w && (i > 0 || out[i + w.length - 1]?.p.includes(','))) [m, len, strong] = [i, w.length, false];
    }
    if (m < 0) break;
    const before = out.slice(0, m);
    const after = out.slice(m + len);
    if (!before.length || sentenceStart(out, m)) {
      // "No no, I'm fine" / "Sorry, mujhe…": nothing to correct, just drop the marker
      out = [...before, ...after];
      from = m;
      continue;
    }
    const fix = correct(before, after, strong);
    if (fix) {
      fixes.push({ from: fix.from, to: fix.to });
      out = fix.toks;
      from = 0;
    } else {
      from = m + len; // leave it, look further on
    }
  }
  return out;
}

function collapseStutters(toks: Tok[]): Tok[] {
  return toks.filter((t, i) => i === 0 || toks[i - 1].p || norm(t.w) !== norm(toks[i - 1].w) || !norm(t.w));
}

export function cleanTranscript(raw: string): CleanResult {
  const fillers: string[] = [];
  const corrections: { from: string; to: string }[] = [];
  let toks = tokenize(raw);
  toks = dropFillers(toks, fillers);
  toks = applyCorrections(toks, corrections);
  toks = collapseStutters(toks);
  let text = render(toks);
  if (/^\p{Lu}/u.test(raw.trim()) && text) text = text[0].toUpperCase() + text.slice(1);
  const rawRendered = render(tokenize(raw));
  return { text, raw: raw.trim(), fillers, corrections, changed: text !== rawRendered };
}
