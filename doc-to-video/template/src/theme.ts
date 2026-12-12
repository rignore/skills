// 영상 테마. 색·글꼴·문서 이름은 src/theme.json 에서 읽는다(조직 팩이 이 파일을 덮어쓴다).
import { Easing, interpolate } from 'remotion';
import theme from './theme.json';

export const C = theme.color;
export const DOC = theme.doc;
export const BRAND = theme.brand;
// 글자 4단계. 이 밖의 크기는 쓰지 않는다. 자막만 예외로 32.
export const T = { cap: 60, h: 36, body: 28, label: 22, sub: 32 };
export const FONT = `"${theme.font.family}", ${theme.font.fallback}`;
export const FONT_FILE = theme.font.file;   // public/ 기준 경로. 비어 있으면 시스템 글꼴
export const DIM = 0.32;           // 지나간 요소의 불투명도
export const GUTTER = 104;         // 좌우 여백
export const STAGE = { left: GUTTER, top: 350, width: 1920 - GUTTER * 2, height: 520 };

// 0→1 진행값. ease-out 하나만 쓴다. 기본 12프레임(0.4초).
export const prog = (f: number, start: number, dur = 12) =>
  interpolate(f, [start, start + dur], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
export const rise = (f: number, start: number, dur = 12) => {
  const p = prog(f, start, dur);
  return { opacity: p, transform: `translateY(${(1 - p) * 16}px)` };
};
export const msToFrame = (ms: number, fps: number) => Math.round((ms / 1000) * fps);
