import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ReactNode } from 'react';
import type { Caption } from '@remotion/captions';
import { BRAND, C, DIM, FONT, GUTTER, T, prog } from './theme';
import { toSentencePages } from './Captions';

/** 머리 틀(위) + 장 단위 진행 막대(아래) + 자막(아래 상자) */
export function Frame({ doc, beatName, beats, beatIndex, captions, children }: {
  doc: string; beatName: string; beats: number[]; beatIndex: number; captions?: Caption[]; children: ReactNode;
}) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, color: C.ink, wordBreak: 'keep-all', letterSpacing: -0.4 }}>
      {children}
      {/* 머리 틀 */}
      <div style={{ position: 'absolute', top: 44, left: GUTTER, right: GUTTER, display: 'flex', justifyContent: 'space-between', fontSize: T.label, fontWeight: 600, color: C.muted }}>
        <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: C.accent, marginRight: 12, verticalAlign: 1 }} />{doc}<span style={{ color: C.rule, margin: '0 12px' }}>|</span>{beatName}</span>
        <span>{BRAND}</span>
      </div>
      {/* 진행 막대: 박자 수만큼 나눠 현재 박자까지 채운다 */}
      <div style={{ position: 'absolute', bottom: 40, left: GUTTER, right: GUTTER, display: 'flex', gap: 10 }}>
        {beats.map((start, i) => {
          const fill = i < beatIndex ? 1 : i === beatIndex ? prog(f, start, 14) : 0;
          return <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: C.chip, overflow: 'hidden' }}><div style={{ width: `${fill * 100}%`, height: '100%', background: C.ink }} /></div>;
        })}
      </div>
      {captions && <Subtitle tokens={captions} f={f} fps={fps} />}
    </AbsoluteFill>
  );
}

function Subtitle({ tokens, f, fps }: { tokens: Caption[]; f: number; fps: number }) {
  const ms = (f / fps) * 1000;
  const page = toSentencePages(tokens).find((p) => ms >= p.startMs - 120 && ms < p.endMs + 200);
  if (!page) return null;
  const o = Math.min(prog(f, (page.startMs - 120) / 1000 * fps, 4), 1 - prog(f, (page.endMs + 80) / 1000 * fps, 4));
  return (
    <div style={{ position: 'absolute', left: GUTTER, right: GUTTER, bottom: 72, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ background: 'rgba(17,24,39,0.86)', color: '#fff', fontSize: T.sub, fontWeight: 500, lineHeight: 1.4, padding: '12px 28px', borderRadius: 10, maxWidth: 1400, textAlign: 'center', whiteSpace: 'normal', wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
        {page.text}
      </div>
    </div>
  );
}

/** 왼쪽 위 화면 문구(60px). start 에 떠오르고 end 8프레임 전부터 사라진다. */
export function Cap({ start, end, children }: { start: number; end: number; children: ReactNode }) {
  const f = useCurrentFrame();
  const o = Math.min(prog(f, start), 1 - prog(f, end - 8, 8));
  const p = prog(f, start);
  if (f < start - 1 || f > end + 1) return null;
  return (
    <div style={{ position: 'absolute', top: 116, left: GUTTER, width: 1600, fontSize: T.cap, fontWeight: 800, lineHeight: 1.2, letterSpacing: -2, color: C.ink, opacity: o, transform: `translateY(${(1 - p) * 16}px)` }}>
      {children}
    </div>
  );
}

/** 흰 카드. focus 면 파란 테두리, past 면 흐리게. */
export function Card({ at, focus, past, style, children }: { at: number; focus?: boolean; past?: boolean; style?: React.CSSProperties; children: ReactNode }) {
  const f = useCurrentFrame();
  const p = prog(f, at);
  // 등장 전에도 자리는 잡아 둔다. 같은 줄의 다른 카드가 먼저 나와 폭을 다 차지하지 않게 한다.
  if (f < at) return <div style={{ padding: '36px 40px', ...style, visibility: 'hidden' }}>{children}</div>;
  return (
    <div style={{ background: C.card, borderRadius: 24, padding: '36px 40px', boxShadow: focus ? `0 0 0 5px ${C.accent}` : 'none', opacity: p * (past ? DIM : 1), transform: `translateY(${(1 - p) * 16}px)`, ...style }}>
      {children}
    </div>
  );
}
export const Label = ({ children, accent }: { children: ReactNode; accent?: boolean }) => (
  <div style={{ fontSize: T.label, fontWeight: 700, color: accent ? C.accent : C.muted, marginBottom: 12 }}>{children}</div>
);
export const H = ({ children }: { children: ReactNode }) => <div style={{ fontSize: T.h, fontWeight: 800, lineHeight: 1.3, marginBottom: 10 }}>{children}</div>;
export const Body = ({ children }: { children: ReactNode }) => <div style={{ fontSize: T.body, fontWeight: 500, lineHeight: 1.5, color: C.body }}>{children}</div>;
export const Pill = ({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'accent' }) => (
  <span style={{ display: 'inline-block', fontSize: T.label, fontWeight: 700, padding: '6px 16px', borderRadius: 999, background: tone === 'accent' ? C.accentSoft : C.chip, color: tone === 'accent' ? C.accent : C.body }}>{children}</span>
);
