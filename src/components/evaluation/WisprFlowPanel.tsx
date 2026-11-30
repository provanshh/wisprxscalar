import {
  Accessibility,
  ArrowRight,
  AudioLines,
  Calculator,
  CircleCheck,
  CirclePlay,
  Code,
  ExternalLink,
  Hand,
  HeartPulse,
  Hospital,
  Languages,
  NotebookPen,
  Phone,
  Radio,
  Rocket,
  Sparkles,
  Timer,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { DEMO_VIDEO_URL } from '@/lib/links';

/**
 * The "Wispr Flow" tab on /evaluation and in the home-page Evaluation modal:
 * where Wispr Flow fits (plan, build, run), time saved, who it helps, what comes next.
 * Every number is either sourced (see SOURCES) or computed from the stated speeds.
 */

/* Speeds used for every time-saved number on this tab (sources below). */
const TYPING_WPM = 45; // keyboard baseline in Wispr Flow's own comparison
const SPEAKING_WPM = 150; // everyday speaking speed (Wispr Flow blog: "150 words per minute or more")

const secs = (words: number, wpm: number) => (words / wpm) * 60;
function fmt(s: number): string {
  if (s >= 90) return `${Math.round(s / 60)} min`;
  return `${Math.round(s)} s`;
}

/* ------------------------------------------------------------ small pieces */

function Section({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h3 className="mt-1 font-[family-name:var(--font-display)] text-[20px] leading-tight font-semibold text-text sm:text-[22px]">
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}

function Chip({ tone, children }: { tone: 'live' | 'setup' | 'ready'; children: ReactNode }) {
  const cls =
    tone === 'live'
      ? 'bg-success/15 text-success'
      : tone === 'setup'
        ? 'bg-accent-soft text-accent-dark'
        : 'bg-surface-mid text-text-secondary';
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cls}`}>{children}</span>
  );
}

/* ------------------------------------------------------------ data */

const HEADLINE: { n: string; l: string; s: string }[] = [
  {
    n: '~4×',
    l: 'faster than typing with Wispr Flow',
    s: 'Wispr Flow: ~220 wpm vs a 45 wpm keyboard',
  },
  {
    n: '3×',
    l: 'faster than phone typing, 20% fewer errors',
    s: 'Stanford · UW · Baidu study, 2016',
  },
  { n: '0', l: 'extra turns when someone corrects themselves', s: 'HelpMe clean-up · 20 tests' },
];

const PILLARS: {
  icon: LucideIcon;
  title: string;
  chip: { tone: 'live' | 'setup' | 'ready'; label: string };
  what: string;
  points: string[];
  saves: string;
}[] = [
  {
    icon: NotebookPen,
    title: 'Plan by voice',
    chip: { tone: 'setup', label: 'Set up · .mcp.json' },
    what: 'Wispr Notetaker records planning calls and talks with doctors and families. Claude Code reads them over the read-only Wispr Flow MCP.',
    points: [
      '"Turn my last planning call into tasks"',
      '"Pull quotes from the doctor interview for the impact section"',
    ],
    saves: 'No typing up notes, no copy-pasting transcripts',
  },
  {
    icon: Code,
    title: 'Build by voice',
    chip: { tone: 'live', label: 'Daily workflow' },
    what: 'Prompts, code comments and commit messages are spoken with Flow (Ctrl+Win) into Claude Code and VS Code.',
    points: [
      'Project words in Flow’s dictionary: Pitampura, MapLibre, agentEngine',
      'Say a file name to tag it in the AI chat',
    ],
    saves: 'About 4× faster input than typing a prompt',
  },
  {
    icon: AudioLines,
    title: 'Panic-proof input',
    chip: { tone: 'live', label: 'Live in the app' },
    what: 'Flow’s idea, "write what they meant", runs on every spoken request: fillers dropped, self-corrections applied.',
    points: [
      'Shown openly in the chat: "Cleaned up · heard …"',
      'Wispr Flow API adapter ready for approved access',
    ],
    saves: 'No wrong hospital, no repeat turn',
  },
];

const EXAMPLES: { moment: string; said: string; words: number; note?: string }[] = [
  {
    moment: 'SOS',
    said: 'Papa ko chest pain hai, saans nahi aa rahi, jaldi ambulance bhejo',
    words: 12,
  },
  {
    moment: 'Blood request',
    said: 'B positive blood chahiye, do units, AIIMS hospital mein',
    words: 9,
  },
  { moment: 'Developer prompt', said: 'A typical 60-word prompt to Claude Code', words: 60 },
  { moment: '50 prompts in a day', said: '50 × 60 words', words: 3000 },
];

const BEFORE_AFTER: { heard: string; reads: string }[] = [
  {
    heard: 'B positive blood chahiye, um, do units, Saroj hospital mein, nahi nahi, AIIMS hospital',
    reads: 'B positive blood chahiye, do units, AIIMS hospital mein',
  },
  { heard: 'do units, no wait, teen units chahiye', reads: 'teen units chahiye' },
  { heard: 'Um, matlab, Papa ko chest pain ho raha hai', reads: 'Papa ko chest pain ho raha hai' },
];

const HELPS: { icon: LucideIcon; who: string; how: string }[] = [
  {
    icon: HeartPulse,
    who: 'Families in a panic',
    how: 'One messy sentence is enough; ums and corrections don’t break it.',
  },
  {
    icon: Languages,
    who: 'People who don’t type in English',
    how: 'Only ~10.6% of Indians speak English. Hindi and Hinglish just work.',
  },
  {
    icon: Accessibility,
    who: 'Elders and people with disabilities',
    how: 'Hands-free from start to finish; every reply is spoken.',
  },
  {
    icon: Hand,
    who: 'Bystanders at an accident',
    how: 'Hands stay on the patient; the phone listens.',
  },
  {
    icon: Hospital,
    who: 'Hospitals and donors',
    how: 'Requests arrive clean and structured: group, units, hospital.',
  },
  {
    icon: Users,
    who: 'The team building it',
    how: 'Talk instead of type; meetings turn into tasks without retyping.',
  },
];

const NEXT: { icon: LucideIcon; title: string; point: string }[] = [
  {
    icon: Sparkles,
    title: 'Wispr Flow API in the app',
    point:
      'Flow transcription with conversation context and a medical dictionary, as soon as access is approved (adapter + tests already in the repo).',
  },
  {
    icon: Radio,
    title: 'Streaming',
    point:
      'Flow’s WebSocket API gives text while the person is still speaking, so the agent can start sooner.',
  },
  {
    icon: Phone,
    title: 'Phone-call line',
    point: 'The same voice + clean-up pipeline for feature phones, no app or data needed.',
  },
  {
    icon: NotebookPen,
    title: 'Doctor-reviewed words',
    point:
      'Notetaker interviews with doctors feed better first-aid wording and a bigger dictionary.',
  },
];

const SOURCES: [string, string][] = [
  ['Wispr Flow: "4x faster than your keyboard" (keyboard 45 wpm)', 'https://wisprflow.ai'],
  [
    'Wispr Flow blog: typing ~40 wpm, speaking 150+ wpm',
    'https://wisprflow.ai/post/voice-productivity',
  ],
  [
    'Stanford: speech 3× faster than phone typing, 20.4% fewer errors (2016)',
    'https://news.stanford.edu/stories/2016/08/stanford-study-speech-recognition-faster-texting',
  ],
  [
    'Census 2011: ~10.6% of Indians speak English',
    'https://en.wikipedia.org/wiki/Multilingualism_in_India',
  ],
  [
    'Wispr Flow MCP (read-only Notetaker access)',
    'https://docs.wisprflow.ai/articles/9551372685-connect-an-mcp-client-to-wispr-flow-remote-mcp-server',
  ],
];

/* ------------------------------------------------------------ calculator */

function TimeCalculator() {
  const [words, setWords] = useState(12);
  const [typing, setTyping] = useState(TYPING_WPM);
  const t = secs(words, typing);
  const s = secs(words, SPEAKING_WPM);
  const pct = Math.max(4, Math.round((s / t) * 100));
  return (
    <div className="rounded-3xl border border-border bg-surface p-4 sm:p-5">
      <p className="flex items-center gap-2 font-[family-name:var(--font-display)] text-[16px] font-semibold text-text">
        <Calculator className="size-4 text-accent-dark" /> Try it
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <label className="block text-[13px] text-text-secondary">
          Words in the message: <b className="text-text">{words}</b>
          <input
            type="range"
            min={5}
            max={120}
            value={words}
            onChange={(e) => setWords(Number(e.target.value))}
            className="mt-1.5 w-full accent-[var(--color-primary)]"
          />
        </label>
        <label className="block text-[13px] text-text-secondary">
          Typing speed: <b className="text-text">{typing} wpm</b>
          <input
            type="range"
            min={10}
            max={80}
            value={typing}
            onChange={(e) => setTyping(Number(e.target.value))}
            className="mt-1.5 w-full accent-[var(--color-primary)]"
          />
        </label>
      </div>
      <div className="mt-4 space-y-2">
        <div>
          <div className="flex justify-between text-[12.5px] text-text-secondary">
            <span>Typing</span>
            <b className="text-text">{fmt(t)}</b>
          </div>
          <div className="mt-1 h-3 rounded-full bg-surface-mid">
            <div className="h-3 rounded-full bg-text-secondary/60" style={{ width: '100%' }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-[12.5px] text-text-secondary">
            <span>Speaking ({SPEAKING_WPM} wpm)</span>
            <b className="text-text">{fmt(s)}</b>
          </div>
          <div className="mt-1 h-3 rounded-full bg-surface-mid">
            <div className="h-3 rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
      <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-[13.5px] text-text">
        <b>{fmt(t - s)} saved</b> · {(t / s).toFixed(1)}× faster. Typing on a phone in a panic is
        usually slower than {TYPING_WPM} wpm, so the real gap is bigger.
      </p>
      <ul className="mt-3 space-y-1.5 text-[12.5px] leading-snug text-text-secondary">
        <li className="flex gap-1.5">
          <Zap className="mt-0.5 size-3.5 shrink-0 text-accent-dark" /> Speaking needs no reading or
          spelling, so it also works for people who cannot type at all.
        </li>
        <li className="flex gap-1.5">
          <Zap className="mt-0.5 size-3.5 shrink-0 text-accent-dark" /> The agent acts on the first
          sentence: no forms, no "shall I start?" step.
        </li>
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------ panel */

export function WisprFlowPanel() {
  return (
    <div className="space-y-8">
      {/* hero */}
      <div className="overflow-hidden rounded-3xl bg-primary-dark p-5 text-white sm:p-7">
        <p className="eyebrow !text-accent">Wispr Flow × HelpMe</p>
        <h2 className="mt-1 font-[family-name:var(--font-display)] text-[26px] leading-tight font-semibold !text-white sm:text-[32px]">
          Voice-first, from the first idea to the last{' '}
          <span className="text-accent">“nahi nahi”</span>
        </h2>
        <p className="mt-2 max-w-3xl text-[14.5px] leading-relaxed text-white/80">
          Planned by voice, built by voice, and every spoken request cleaned up before the agent
          acts, so help starts moving sooner.
        </p>
        <a
          href={DEMO_VIDEO_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-[14px] font-bold text-primary-dark transition-transform hover:-translate-y-0.5"
        >
          <CirclePlay className="size-4" /> Watch the 2:44 demo
        </a>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {HEADLINE.map((h) => (
            <div key={h.l} className="rounded-2xl bg-white/8 p-4">
              <p className="font-[family-name:var(--font-display)] text-[34px] leading-none font-semibold text-accent">
                {h.n}
              </p>
              <p className="mt-1.5 text-[13.5px] leading-snug font-medium">{h.l}</p>
              <p className="mt-1 text-[11px] text-white/55">{h.s}</p>
            </div>
          ))}
        </div>
      </div>

      {/* where it fits */}
      <Section eyebrow="Where Wispr Flow fits" title="Plan, build and run by voice">
        <div className="grid gap-3 lg:grid-cols-3">
          {PILLARS.map((p, i) => (
            <div
              key={p.title}
              className="flex flex-col rounded-3xl border-2 border-accent/40 bg-gradient-to-br from-accent-soft to-surface p-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-10 place-items-center rounded-xl bg-primary text-accent">
                  <p.icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-text-secondary">STEP {i + 1}</p>
                  <p className="font-[family-name:var(--font-display)] text-[17px] leading-tight font-semibold text-text">
                    {p.title}
                  </p>
                </div>
              </div>
              <div className="mt-2">
                <Chip tone={p.chip.tone}>{p.chip.label}</Chip>
              </div>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-text">{p.what}</p>
              <ul className="mt-2 space-y-1">
                {p.points.map((pt) => (
                  <li
                    key={pt}
                    className="flex gap-1.5 text-[12.5px] leading-snug text-text-secondary"
                  >
                    <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-accent-dark" /> {pt}
                  </li>
                ))}
              </ul>
              <p className="mt-auto flex items-center gap-1.5 pt-3 text-[12.5px] font-semibold text-primary">
                <Zap className="size-3.5 text-accent-dark" /> {p.saves}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* time saved */}
      <Section
        eyebrow="Time saved"
        title="Seconds matter in an emergency, minutes add up in a build"
      >
        <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
          <div className="overflow-hidden rounded-3xl border border-border">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-primary text-white">
                <tr>
                  <th className="px-3 py-2.5 font-semibold sm:px-4">Moment</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Typing</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Speaking</th>
                  <th className="px-3 py-2.5 text-right font-semibold sm:px-4">Saved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {EXAMPLES.map((e) => {
                  const t = secs(e.words, TYPING_WPM);
                  const s = secs(e.words, SPEAKING_WPM);
                  return (
                    <tr key={e.moment}>
                      <td className="px-3 py-2.5 sm:px-4">
                        <b className="block text-text">{e.moment}</b>
                        <span className="text-[11.5px] text-text-secondary">
                          “{e.said}” · {e.words.toLocaleString('en-IN')} words
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap text-text-secondary">
                        {fmt(t)}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap text-text-secondary">
                        {fmt(s)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold whitespace-nowrap text-primary sm:px-4">
                        {fmt(t - s)}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-accent-soft/50">
                  <td className="px-3 py-2.5 sm:px-4">
                    <b className="block text-text">Someone corrects themselves</b>
                    <span className="text-[11.5px] text-text-secondary">
                      “Saroj hospital, nahi nahi, AIIMS hospital”
                    </span>
                  </td>
                  <td
                    className="px-3 py-2.5 text-right text-[12px] text-text-secondary"
                    colSpan={2}
                  >
                    without clean-up: wrong hospital, one more turn (~10 s, estimate)
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold whitespace-nowrap text-primary sm:px-4">
                    ~10 s
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="border-t border-border bg-surface-low px-4 py-2 text-[11px] text-text-secondary">
              Computed at {TYPING_WPM} wpm typing vs {SPEAKING_WPM} wpm speaking (sources below).
              Wispr Flow’s own figure, ~220 wpm, would make the gap bigger.
            </p>
          </div>
          <TimeCalculator />
        </div>
      </Section>

      {/* before / after */}
      <Section eyebrow="What clean-up does" title="Messy speech in, what they meant out">
        <div className="space-y-2">
          {BEFORE_AFTER.map((b) => (
            <div
              key={b.heard}
              className="grid items-center gap-2 rounded-2xl border border-border bg-surface p-3 sm:grid-cols-[1fr_auto_1fr]"
            >
              <p className="text-[13px] text-text-secondary">
                <span className="mr-1.5 rounded-full bg-surface-mid px-2 py-0.5 text-[10.5px] font-bold">
                  HEARD
                </span>
                {b.heard}
              </p>
              <ArrowRight className="hidden size-4 text-accent-dark sm:block" />
              <p className="text-[13.5px] font-semibold text-text">
                <span className="mr-1.5 rounded-full bg-primary px-2 py-0.5 text-[10.5px] font-bold text-accent">
                  AGENT READS
                </span>
                {b.reads}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* who it helps */}
      <Section eyebrow="Impact" title="Who it helps, and how">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HELPS.map((h) => (
            <div
              key={h.who}
              className="flex gap-3 rounded-2xl border border-border bg-surface p-3.5"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <h.icon className="size-5" />
              </span>
              <span>
                <b className="block text-[14px] text-text">{h.who}</b>
                <span className="text-[12.5px] leading-snug text-text-secondary">{h.how}</span>
              </span>
            </div>
          ))}
        </div>
      </Section>

      {/* faster next */}
      <Section eyebrow="Faster next" title="How Wispr Flow makes it faster still">
        <div className="grid gap-3 sm:grid-cols-2">
          {NEXT.map((n) => (
            <div
              key={n.title}
              className="flex gap-3 rounded-2xl border-2 border-border bg-surface p-4"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-primary">
                <n.icon className="size-5" />
              </span>
              <span>
                <b className="flex items-center gap-1.5 font-[family-name:var(--font-display)] text-[15px] text-text">
                  {n.title}
                </b>
                <span className="text-[13px] leading-snug text-text-secondary">{n.point}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-primary px-4 py-3 text-[13px] text-white">
          <Rocket className="size-4 text-accent" />
          <span>
            <b className="text-accent">Status today:</b> clean-up live in the app · build workflow
            on Flow + MCP · Flow API adapter ready
          </span>
          <span className="ml-auto flex items-center gap-1 text-[12px] text-white/70">
            <CircleCheck className="size-3.5" /> times computed from the cited speeds
          </span>
        </div>
      </Section>

      {/* sources */}
      <section className="rounded-2xl border border-border bg-surface-low p-4">
        <p className="flex items-center gap-1.5 text-[12px] font-bold text-text-secondary">
          <Timer className="size-3.5" /> SOURCES
        </p>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {SOURCES.map(([label, href]) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[12.5px] text-primary hover:underline"
              >
                {label} <ExternalLink className="size-3" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
