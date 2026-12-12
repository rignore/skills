import type { Caption } from '@remotion/captions';
import { msToFrame } from './theme';

// 어절 연쇄로 타임스탬프를 찾는다. 「두 방식 모두」처럼 띄어 쓴 구절을 받아, 이어지는 어절들이 각 단어로 시작하는 첫 위치를 돌려준다.
// after(프레임) 이후에서만 찾는다. 못 찾으면 렌더를 멈춰 내레이션과 장면이 어긋난 것을 바로 알린다.
export function makeCue(captions: Caption[], fps: number, act: string) {
  const at = (phrase: string, after = 0) => {
    const words = phrase.split(' ');
    const afterMs = (after / fps) * 1000;
    for (let i = 0; i + words.length <= captions.length; i++) {
      if (captions[i].startMs < afterMs) continue;
      if (words.every((w, k) => captions[i + k].text.startsWith(w))) return msToFrame(captions[i].startMs, fps);
    }
    throw new Error(`[${act}] 내레이션에서 「${phrase}」를 찾지 못했습니다`);
  };
  return at;
}
