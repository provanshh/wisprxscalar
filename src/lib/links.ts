/** Public links and credits used across the app (evaluation page, modal, Wispr Flow tab). */

/** Demo video. Override with VITE_DEMO_VIDEO_URL if a new cut is uploaded. */
export const DEMO_VIDEO_URL: string = import.meta.env.VITE_DEMO_VIDEO_URL || 'https://www.youtube.com/watch?v=2SG1fdlW3Ck';

export const GITHUB_URL = 'https://github.com/provanshh/wisprxscalar';

/** Pitch deck (PDF, 20 pages): Google Drive copy; the same file is in the repo at docs/HelpMe-pitch-deck.pdf. */
export const DECK_URL = 'https://drive.google.com/file/d/1ajexPxpjDzD5pIAIZ54sdxdaATLk7qqV/view?usp=sharing';

export const AUTHOR = {
  name: 'Vansh Singla',
  college: 'Maharaja Agrasen Institute of Technology, Delhi',
  email: 'vs.vansh19@gmail.com',
};

/** Chapters of the demo video (seconds), shown next to the player. */
export const VIDEO_CHAPTERS: { t: number; label: string }[] = [
  { t: 0, label: 'The problem: panic, typing, English-only forms' },
  { t: 27, label: 'Panic-proof voice: "nahi nahi, AIIMS" cleaned up' },
  { t: 48, label: 'SOS agent: ambulance, hospital, first aid' },
  { t: 71, label: 'Blood: banks, compatible donors, WhatsApp' },
  { t: 96, label: 'Voice on every page + live map' },
  { t: 131, label: 'Built with Wispr Flow + impact' },
];

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
