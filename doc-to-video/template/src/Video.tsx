// 막을 순서대로 이어 붙인다. 막 목록은 scenes/scenes.json, 음성·자막은 public/audio/<id>.json(scripts/tts.mjs 산출물).
import { Audio, Sequence, staticFile, type CalculateMetadataFunction } from 'remotion';
import type { Caption } from '@remotion/captions';
import { Frame } from './Frame';
import { DOC } from './theme';
import scenes from '../scenes/scenes.json';
import { ACTS } from './acts';

const FPS = 30;
const GAP_MS = 700; // 막 사이 쉼
type Track = { audio: string; captions: Caption[] };
export type VideoProps = { tracks?: Track[] };

const lens = (tracks: Track[]) => tracks.map((t) => Math.ceil(((t.captions[t.captions.length - 1].endMs + GAP_MS) / 1000) * FPS));

export const calcMetadata: CalculateMetadataFunction<VideoProps> = async ({ props }) => {
  const tracks = props.tracks ?? await Promise.all(scenes.acts.map(async (a) => {
    const r = await fetch(staticFile(`audio/${a.id}.json`));
    if (!r.ok) throw new Error(`음성이 없습니다: public/audio/${a.id}.json — scripts/tts.mjs 를 먼저 실행하세요`);
    return r.json();
  }));
  return { props: { tracks }, fps: FPS, durationInFrames: lens(tracks).reduce((s, x) => s + x, 0) };
};

export function DocVideo({ tracks }: VideoProps) {
  if (!tracks) return null;
  const L = lens(tracks);
  const starts = L.map((_, i) => L.slice(0, i).reduce((s, x) => s + x, 0));
  return (
    <>
      {scenes.acts.map((a, i) => {
        const Act = ACTS[a.id];
        if (!Act) throw new Error(`장면 컴포넌트가 없습니다: ${a.id} — src/acts/index.ts 에 등록하세요`);
        return (
          <Sequence key={a.id} from={starts[i]} durationInFrames={L[i]} name={`${i + 1}막 ${a.name}`}>
            <Frame doc={DOC} beatName={`${i + 1}막 ${a.name}`} beats={starts.map((s) => s - starts[i])} beatIndex={i} captions={tracks[i].captions}>
              <Audio src={staticFile(tracks[i].audio)} />
              <Act captions={tracks[i].captions} dur={L[i]} />
            </Frame>
          </Sequence>
        );
      })}
    </>
  );
}
