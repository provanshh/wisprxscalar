import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { S01, S02, S03, S04, S05, S06, type SceneProps } from './scenes1';
import { S07, S08, S09, S10, S11, S12, S13 } from './scenes2';
import { buildTimeline, FPS } from './timeline';
import { C, FONT } from './ui';

const SCENES: Record<string, React.FC<SceneProps>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09, s10: S10, s11: S11, s12: S12, s13: S13 };

/** Scenes whose big on-screen words already say the line. */
const NO_SUBTITLES = new Set(['s01', 's13']);

/** `clean` hides subtitles and the progress bar (used for pitch-deck screenshots). */
export const HelpMeDemo: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const { scenes, total } = buildTimeline();
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const voice = scenes.flatMap((s) => s.lines.map((l) => ({ ...l, abs: s.from + l.start, scene: s.script.id })));
  const talkingAt = (sec: number) => voice.some((l) => l.audio && sec >= l.abs - 0.15 && sec <= l.abs + l.dur + 0.15);

  const bedFrom = scenes.find((s) => s.script.id === 's03')?.from ?? 0;
  const bedLen = total - bedFrom;
  const current = voice.find((l) => l.speaker === 'narrator' && !NO_SUBTITLES.has(l.scene) && t >= l.abs && t <= l.abs + l.dur + 0.3);

  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT }}>
      {scenes.map((s) => {
        const Comp = SCENES[s.script.id];
        return (
          <Sequence key={s.script.id} from={Math.round(s.from * FPS)} durationInFrames={Math.round(s.duration * FPS)} name={`${s.script.id} · ${s.script.title}`}>
            <Comp lines={s.lines} duration={s.duration} />
          </Sequence>
        );
      })}

      {/* voiceover, one clip per line (from public/voice, once recorded) */}
      {voice
        .filter((l) => l.audio)
        .map((l) => (
          <Sequence key={l.id} from={Math.round(l.abs * FPS)} layout="none" name={`voice:${l.id}`}>
            <Audio src={staticFile(l.audio as string)} volume={l.gain} />
          </Sequence>
        ))}

      {/* music bed: starts at the reveal, ducks under the voice, fades out at the end */}
      <Sequence from={Math.round(bedFrom * FPS)} layout="none" name="music bed">
        <Audio
          src={staticFile('sfx/bed.wav')}
          loop
          volume={(f) => {
            const sec = f / FPS;
            const fade = interpolate(sec, [0, 1.2, bedLen - 2.5, bedLen], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return fade * (talkingAt(bedFrom + sec) ? 0.07 : 0.16);
          }}
        />
      </Sequence>

      {/* subtitles for the narrator */}
      {current && !clean && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center' }}>
          <div style={{ maxWidth: 1560, background: 'rgba(21,38,27,0.86)', color: '#fff', borderRadius: 22, padding: '14px 30px', fontSize: 34, fontWeight: 500, lineHeight: 1.35, textAlign: 'center' }}>
            {current.text}
          </div>
        </div>
      )}

      {/* progress */}
      {!clean && <div style={{ position: 'absolute', left: 0, top: 0, height: 7, width: `${(t / total) * 100}%`, background: C.accent }} />}
    </AbsoluteFill>
  );
};
