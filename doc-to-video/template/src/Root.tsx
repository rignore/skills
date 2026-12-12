import { Composition } from 'remotion';
import { FontGate } from './FontGate';
import { DocVideo, calcMetadata, type VideoProps } from './Video';

const V = (p: VideoProps) => <FontGate><DocVideo {...p} /></FontGate>;

export const Root = () => (
  <Composition id="DocVideo" component={V} width={1920} height={1080} fps={30} durationInFrames={1}
    defaultProps={{}} calculateMetadata={calcMetadata} />
);
