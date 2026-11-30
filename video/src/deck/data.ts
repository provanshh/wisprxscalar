/** Pitch deck constants. Pure data (no imports) so the Node build script can read it too. */

export const LIVE_URL = 'https://helpme-wisprxscalar.onrender.com';
/** Start page on GitHub Pages: wakes the free live server, then links into the app. */
export const START_URL = 'https://provanshh.github.io/wisprxscalar/';
export const START_LABEL = 'provanshh.github.io/wisprxscalar';
export const VIDEO_URL = 'https://www.youtube.com/watch?v=2SG1fdlW3Ck';
export const GITHUB_URL = 'https://github.com/provanshh/wisprxscalar';
export const AUTHOR = 'Vansh Singla';
export const COLLEGE = 'Maharaja Agrasen Institute of Technology, Delhi';
export const EMAIL = 'vs.vansh19@gmail.com';
export const TOTAL_SLIDES = 20;

/** Clickable areas (slide pixels, 1920×1080). The slides draw buttons here; the PDF gets real links. */
export interface LinkRect {
  slide: number; // 1-based
  x: number;
  y: number;
  w: number;
  h: number;
  url: string;
}

export const LINKS: LinkRect[] = [
  { slide: 1, x: 120, y: 800, w: 400, h: 76, url: START_URL },
  { slide: 1, x: 535, y: 800, w: 370, h: 76, url: VIDEO_URL },
  { slide: 1, x: 920, y: 800, w: 310, h: 76, url: GITHUB_URL },
  { slide: 7, x: 1330, y: 72, w: 500, h: 70, url: VIDEO_URL },
  { slide: 18, x: 90, y: 860, w: 560, h: 76, url: START_URL },
  { slide: 18, x: 670, y: 860, w: 560, h: 76, url: VIDEO_URL },
  { slide: 18, x: 1250, y: 860, w: 580, h: 76, url: GITHUB_URL },
  { slide: 20, x: 330, y: 520, w: 380, h: 440, url: START_URL },
  { slide: 20, x: 770, y: 520, w: 380, h: 440, url: VIDEO_URL },
  { slide: 20, x: 1210, y: 520, w: 380, h: 440, url: GITHUB_URL },
];

export const linksOn = (slide: number) => LINKS.filter((l) => l.slide === slide);
