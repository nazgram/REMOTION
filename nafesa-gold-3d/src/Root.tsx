import React from 'react';
import {Composition} from 'remotion';
import {NafesaGold} from './NafesaGold';
export const RemotionRoot: React.FC = () => (
  <Composition id="NafesaGold3D" component={NafesaGold} durationInFrames={300} fps={30} width={1080} height={1920} />
);
