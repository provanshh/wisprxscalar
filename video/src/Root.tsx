import React from 'react';
import { Composition } from 'remotion';
import { buildTimeline, FPS, HEIGHT, WIDTH } from './timeline';
import { PitchDeck, SLIDES } from './deck/Deck';
import { HelpMeDemo } from './Video';

export const RemotionRoot: React.FC = () => {
  const { total } = buildTimeline();
  return (
    <>
      <Composition id="HelpMeDemo" component={HelpMeDemo} durationInFrames={Math.ceil(total * FPS)} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ clean: false }} />
      <Composition id="PitchDeck" component={PitchDeck} durationInFrames={SLIDES.length} fps={1} width={WIDTH} height={HEIGHT} />
    </>
  );
};
