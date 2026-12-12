// 예시 막. 화면 문구(Cap) 하나와 카드 두 장이 내레이션 단어에 맞춰 뜬다.
// 시점은 숫자로 박지 않고 at('단어 구절') 로 찾는다. 내레이션을 고쳐 다시 합성하면 시점도 따라온다.
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Body, Cap, Card, H, Label } from '../Frame';
import { makeCue } from '../cues';
import type { ActProps } from './index';

export function Example({ captions, dur }: ActProps) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = makeCue(captions, fps, '예시 막');
  const a = at(captions[0].text);                 // 첫 어절. 실제 막에서는 내레이션의 구절을 적는다.
  const b = at(captions[Math.floor(captions.length / 2)].text, a + 1);
  return (
    <>
      <Cap start={0} end={dur}>화면 문구 — 이 막의 결론 한 줄</Cap>
      <div style={{ position: 'absolute', left: 104, right: 104, top: 330, display: 'flex', gap: 32 }}>
        <Card at={a} focus={f < b} style={{ flex: 1 }}><Label accent>첫 번째</Label><H>카드 제목</H><Body>설명 한 줄</Body></Card>
        <Card at={b} focus={f >= b} style={{ flex: 1 }}><Label accent>두 번째</Label><H>카드 제목</H><Body>설명 한 줄</Body></Card>
      </div>
    </>
  );
}
