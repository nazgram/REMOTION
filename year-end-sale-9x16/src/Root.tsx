import {Composition} from 'remotion';
import {DURATION, FPS} from './timing';
import {YearEndSale} from './YearEndSale';

export const Root = () => (
  <Composition
    id="YearEndSale"
    component={YearEndSale}
    durationInFrames={Math.round(DURATION * FPS)}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
