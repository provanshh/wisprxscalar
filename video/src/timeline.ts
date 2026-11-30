import manifest from './voice-manifest.json';
import { GAP, SCENES, estimateSeconds, type Line, type SceneScript } from './script';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

type Manifest = Record<string, { file: string; sec: number; gain?: number }>;
const voice = manifest as Manifest;

export interface TimedLine extends Line {
  /** seconds from the start of the scene */
  start: number;
  dur: number;
  audio: string | null;
  /** volume that levels this clip against the other voices */
  gain: number;
}

export interface TimedScene {
  script: SceneScript;
  /** seconds from the start of the video */
  from: number;
  duration: number;
  lines: TimedLine[];
}

export function buildTimeline(): { scenes: TimedScene[]; total: number; hasVoice: boolean } {
  let at = 0;
  const scenes = SCENES.map((s) => {
    let t = s.lead;
    const lines = s.lines.map((l, i) => {
      const v = voice[l.id];
      const dur = v ? v.sec : estimateSeconds(l);
      if (i > 0) t += GAP;
      const tl: TimedLine = { ...l, start: t, dur, audio: v ? v.file : null, gain: v?.gain ?? 1 };
      t += dur;
      return tl;
    });
    const duration = Math.max(s.minSec, t + s.tail);
    const scene: TimedScene = { script: s, from: at, duration, lines };
    at += duration;
    return scene;
  });
  return { scenes, total: at, hasVoice: Object.keys(voice).length > 0 };
}

/** Start/end of a line inside a scene (falls back to the scene start). */
export function cue(lines: TimedLine[], id: string): { start: number; end: number; dur: number } {
  const l = lines.find((x) => x.id === id);
  return l ? { start: l.start, end: l.start + l.dur, dur: l.dur } : { start: 0, end: 0, dur: 0 };
}
