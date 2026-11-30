/**
 * The voiceover, line by line. Single source of truth for:
 *   - the video timeline (src/timeline.ts) and
 *   - VOICEOVER_SCRIPT.md (npm run script:export)
 *
 * `text` is what appears in captions; `tts` is the same line spelled for ElevenLabs
 * ("Help Me", "Whisper Flow", "Aims", "S O S") so it is pronounced right.
 * Audio files go in public/voice/<id>.mp3; `npm run voice:scan` reads their real
 * lengths and the timeline stretches to fit them.
 */

export type Speaker = 'narrator' | 'user' | 'agent';

/** Seconds between lines inside a scene. */
export const GAP = 0.3;

export interface Line {
  id: string;
  speaker: Speaker;
  text: string;
  tts: string;
  /** Delivery note for the voice actor / ElevenLabs. */
  how: string;
}

export interface SceneScript {
  id: string;
  title: string;
  /** Seconds before the first line starts. */
  lead: number;
  /** Seconds the scene holds after the last line. */
  tail: number;
  /** Minimum on-screen time, so animations finish even if the lines are short. */
  minSec: number;
  lines: Line[];
}

export const SCENES: SceneScript[] = [
  {
    id: 's01',
    title: 'Hook: 2 AM',
    minSec: 6.5,
    lead: 0.6,
    tail: 0.5,
    lines: [
      {
        id: '01-narrator',
        speaker: 'narrator',
        text: '2 AM. Papa has chest pain. And every app wants you to… type.',
        tts: 'Two A.M. Papa has chest pain. And every app wants you to... type.',
        how: 'Low, tense, slow. Pause before "type".',
      },
    ],
  },
  {
    id: 's02',
    title: 'The problem',
    minSec: 12,
    lead: 0.2,
    tail: 0.5,
    lines: [
      {
        id: '02-narrator',
        speaker: 'narrator',
        text: 'In a panic, hands shake. 9 in 10 Indians don’t speak English. Millions can’t read a form at all. When every second counts, typing is the problem.',
        tts: "In a panic, hands shake. Nine in ten Indians don't speak English. Millions can't read a form at all. When every second counts, typing is the problem.",
        how: 'Building urgency, a beat after each sentence.',
      },
    ],
  },
  {
    id: 's03',
    title: 'Meet HelpMe',
    minSec: 8,
    lead: 0.4,
    tail: 0.6,
    lines: [
      {
        id: '03-narrator',
        speaker: 'narrator',
        text: 'Meet HelpMe. Emergency help for India, one spoken sentence away. No typing. No forms. Just say it.',
        tts: 'Meet Help Me. Emergency help for India, one spoken sentence away. No typing. No forms. Just say it.',
        how: 'Warm, confident, a smile in the voice. Punchy on "Just say it."',
      },
    ],
  },
  {
    id: 's04',
    title: 'Panic-proof voice (Wispr Flow idea)',
    minSec: 19,
    lead: 0.4,
    tail: 0.8,
    lines: [
      {
        id: '04a-user',
        speaker: 'user',
        text: 'B positive blood chahiye, um, do units, Saroj hospital mein… nahi nahi, AIIMS hospital!',
        tts: 'B positive blood chahiye, um, do units, Saroj hospital mein... nahi nahi, Aims hospital!',
        how: 'Panicked, fast, breathless. Real hesitation on "um", quick self-correction.',
      },
      {
        id: '04b-narrator',
        speaker: 'narrator',
        text: 'Panicked people don’t speak cleanly. Inspired by Wispr Flow, HelpMe writes what you meant. The “um” is gone, the correction applied, and the request goes to AIIMS, not Saroj. First try.',
        tts: "Panicked people don't speak cleanly. Inspired by Whisper Flow, Help Me writes what you meant. The um is gone, the correction applied, and the request goes to Aims, not Saroj. First try.",
        how: 'Calm, clear, a little proud on "First try."',
      },
    ],
  },
  {
    id: 's05',
    title: 'SOS agent',
    minSec: 21,
    lead: 0.3,
    tail: 0.6,
    lines: [
      {
        id: '05a-user',
        speaker: 'user',
        text: 'Papa ko chest pain ho raha hai, saans nahi aa rahi!',
        tts: 'Papa ko chest pain ho raha hai, saans nahi aa rahi!',
        how: 'Scared, urgent, Hinglish.',
      },
      {
        id: '05b-agent',
        speaker: 'agent',
        text: 'Abhi nearest ambulance bula raha hoon aur hospital ko alert kar raha hoon. Tab tak, patient ko bithayein aur kapde dheele karein.',
        tts: 'Abhi nearest ambulance bula raha hoon aur hospital ko alert kar raha hoon. Tab tak, patient ko bithaayein aur kapde dheele karein.',
        how: 'The app: calm, steady, reassuring Hinglish.',
      },
      {
        id: '05c-narrator',
        speaker: 'narrator',
        text: 'The SOS agent acts on the very first sentence. Ambulance on the way, hospital alerted, first aid read out loud. No “shall I start?”',
        tts: 'The S O S agent acts on the very first sentence. Ambulance on the way, hospital alerted, first aid read out loud. No "shall I start?"',
        how: 'Brisk, energetic.',
      },
    ],
  },
  {
    id: 's06',
    title: 'Find blood',
    minSec: 13,
    lead: 0.3,
    tail: 0.6,
    lines: [
      {
        id: '06a-narrator',
        speaker: 'narrator',
        text: 'Need blood? HelpMe finds real blood banks nearby, alerts only compatible donors, and opens a live request in seconds.',
        tts: 'Need blood? Help Me finds real blood banks nearby, alerts only compatible donors, and opens a live request in seconds.',
        how: 'Quick, upbeat.',
      },
      {
        id: '06b-agent',
        speaker: 'agent',
        text: 'Ho gaya. 4 blood banks mile, aur 6 compatible donors ko alert bhej diya hai.',
        tts: 'Ho gaya. Chaar blood banks mile, aur chheh compatible donors ko alert bhej diya hai.',
        how: 'The app: friendly, reassuring.',
      },
    ],
  },
  {
    id: 's07',
    title: 'WhatsApp alerts',
    minSec: 10,
    lead: 0.3,
    tail: 0.8,
    lines: [
      {
        id: '07-narrator',
        speaker: 'narrator',
        text: 'Donors get a WhatsApp alert. One tap to accept, a start code for safety, and live location until they arrive.',
        tts: 'Donors get a WhatsApp alert. One tap to accept, a start code for safety, and live location until they arrive.',
        how: 'Steady, clear.',
      },
    ],
  },
  {
    id: 's08',
    title: 'Voice on every page',
    minSec: 15,
    lead: 0.3,
    tail: 0.6,
    lines: [
      {
        id: '08a-user',
        speaker: 'user',
        text: 'मुझे पास का अस्पताल दिखाओ',
        tts: 'मुझे पास का अस्पताल दिखाओ।',
        how: 'Hindi, normal pace.',
      },
      {
        id: '08b-user',
        speaker: 'user',
        text: 'Nearest pharmacy, open now.',
        tts: 'Nearest pharmacy, open now.',
        how: 'English, quick.',
      },
      {
        id: '08c-narrator',
        speaker: 'narrator',
        text: 'Every page listens. Hospitals, doctors, pharmacies, ambulances. Ask in Hindi, English or Hinglish. Anything bigger goes straight to the SOS agent.',
        tts: 'Every page listens. Hospitals, doctors, pharmacies, ambulances. Ask in Hindi, English or Hinglish. Anything bigger goes straight to the S O S agent.',
        how: 'Rhythmic on the list.',
      },
    ],
  },
  {
    id: 's09',
    title: 'Live map',
    minSec: 8,
    lead: 0.3,
    tail: 0.6,
    lines: [
      {
        id: '09-narrator',
        speaker: 'narrator',
        text: 'A live map of real hospitals, pharmacies and blood banks, with the fastest route, one tap away.',
        tts: 'A live map of real hospitals, pharmacies and blood banks, with the fastest route, one tap away.',
        how: 'Smooth.',
      },
    ],
  },
  {
    id: 's10',
    title: 'Donors and languages',
    minSec: 10,
    lead: 0.3,
    tail: 0.6,
    lines: [
      {
        id: '10-narrator',
        speaker: 'narrator',
        text: 'Want to give back? Become a donor in five quick steps. And whichever language you start in, HelpMe keeps replying in it.',
        tts: 'Want to give back? Become a donor in five quick steps. And whichever language you start in, Help Me keeps replying in it.',
        how: 'Warm.',
      },
    ],
  },
  {
    id: 's11',
    title: 'Built with Wispr Flow',
    minSec: 17,
    lead: 0.4,
    tail: 0.8,
    lines: [
      {
        id: '11-narrator',
        speaker: 'narrator',
        text: 'And HelpMe was built the way it works: by voice. Planning calls in Wispr Notetaker, read straight into Claude Code through the Wispr Flow MCP. Every prompt dictated with Wispr Flow, up to 4× faster than typing.',
        tts: 'And Help Me was built the way it works: by voice. Planning calls in Whisper Notetaker, read straight into Claude Code through the Whisper Flow M C P. Every prompt dictated with Whisper Flow, up to four times faster than typing.',
        how: 'Excited, the "reveal". Lift on "by voice."',
      },
    ],
  },
  {
    id: 's12',
    title: 'Impact',
    minSec: 9,
    lead: 0.3,
    tail: 0.6,
    lines: [
      {
        id: '12-narrator',
        speaker: 'narrator',
        text: 'For families in panic. For elders. For anyone who can’t type, or read English. Seconds saved, when seconds matter.',
        tts: "For families in panic. For elders. For anyone who can't type, or read English. Seconds saved, when seconds matter.",
        how: 'Slower, heartfelt.',
      },
    ],
  },
  {
    id: 's13',
    title: 'Close',
    minSec: 6,
    lead: 0.3,
    tail: 2.2,
    lines: [
      {
        id: '13-narrator',
        speaker: 'narrator',
        text: 'HelpMe. Madad, bas ek sentence door.',
        tts: 'Help Me. Madad, bas ek sentence door.',
        how: 'Confident sign-off, smile.',
      },
    ],
  },
];

/**
 * The order to record in: all narrator lines, then the caller, then the agent (one voice at a time).
 * Downloads that keep ElevenLabs' own file names are matched to lines in this order.
 */
export const RECORDING_ORDER: Line[] = (['narrator', 'user', 'agent'] as Speaker[]).flatMap((sp) =>
  SCENES.flatMap((s) => s.lines).filter((l) => l.speaker === sp),
);

/** Rough length before real audio exists: ~2.5 words/s for the narrator, a bit faster for the user. */
export function estimateSeconds(line: Line): number {
  const words = line.tts.split(/\s+/).filter(Boolean).length;
  const wps = line.speaker === 'user' ? 2.7 : line.speaker === 'agent' ? 2.6 : 2.45;
  const pauses = (line.tts.match(/\.\.\.|[.!?]/g) ?? []).length * 0.18;
  return Math.max(1.6, words / wps + pauses);
}
