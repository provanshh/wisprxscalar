import React from 'react';
import { useCurrentFrame } from 'remotion';
import { S1, S10, S2, S3, S4, S5, S6, S7, S8, S9 } from './slides1';
import { S11, S12, S13, S14, S15, S16, S17, S18, S19, S20 } from './slides2';

/** One frame per slide: frame 0 = slide 1. Rendered to PNGs and stitched into a PDF by scripts/build-deck.mjs. */
export const SLIDES: React.FC[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20];

export const PitchDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const Slide = SLIDES[Math.min(frame, SLIDES.length - 1)];
  return <Slide />;
};
