import React from 'react';
import {Composition} from 'remotion';
import {Tutorial, FPS, TOTAL} from './Tutorial';
export const RemotionRoot: React.FC = () => (
  <Composition id="Tutorial" component={Tutorial} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{withAudio: true}} />
);
