import { interpolate, useCurrentFrame } from 'remotion';
import type { CSSProperties, ReactNode } from 'react';
import { C, DIM, T, prog } from './theme';

/** 담당자 표시. 지금 말하는 행만 파랑. */
export const Who = ({ children, on }: { children: ReactNode; on?: boolean }) => (
  <span style={{ display: 'inline-block', fontSize: T.label, fontWeight: 700, padding: '4px 14px', borderRadius: 999, background: on ? C.accent : C.chip, color: on ? '#fff' : C.body, marginRight: 12, whiteSpace: 'nowrap' }}>{children}</span>
);

/** 등장 시점 at 에 떠오르는 요소 */
export function Appear({ at, style, children, dim }: { at: number; style?: CSSProperties; children: ReactNode; dim?: boolean }) {
  const f = useCurrentFrame();
  if (f < at) return <div style={{ ...style, visibility: 'hidden' }}>{children}</div>;
  const p = prog(f, at);
  return <div style={{ ...style, opacity: p * (dim ? DIM : 1), transform: `translateY(${(1 - p) * 16}px)` }}>{children}</div>;
}

/** 일정 구간에만 보이는 층. start 에 나타나고 end 에 14프레임 동안 사라진다. */
export function Layer({ start, end, style, children }: { start: number; end: number; style?: CSSProperties; children: ReactNode }) {
  const f = useCurrentFrame();
  if (f < start || f > end + 14) return null;
  const o = Math.min(prog(f, start, 14), 1 - prog(f, end, 14));
  return <div style={{ position: 'absolute', opacity: o, ...style }}>{children}</div>;
}

// ── 단계 비교 표 ──
export type Col = { head: string; cells: ReactNode[]; at: number[]; frame?: boolean; headAt?: number };
export function StageTable({ rows, cols, active, rowAt, top, rowH = 96, firstW = 300, mergeLast }: {
  rows: string[]; cols: Col[]; active: number; rowAt: number[]; top: number; rowH?: number; firstW?: number; mergeLast?: boolean;
}) {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 104, right: 104, top }}>
      <div style={{ display: 'flex', height: 64, alignItems: 'center' }}>
        <div style={{ width: firstW }} />
        {cols.map((c, j) => (
          <div key={j} style={{ flex: 1, padding: '0 24px', fontSize: T.body, fontWeight: 800, color: c.frame ? C.accent : C.ink, opacity: c.headAt === undefined ? 1 : prog(f, c.headAt) }}>{c.head}</div>
        ))}
      </div>
      {rows.map((r, i) => {
        const shown = f >= rowAt[i];
        const o = shown ? prog(f, rowAt[i]) * (active === i || active < 0 ? 1 : DIM) : 0;
        const merged = mergeLast && i === rows.length - 1;
        return (
          <div key={i} style={{ display: 'flex', height: rowH, marginBottom: 10, opacity: o }}>
            <div style={{ width: firstW, display: 'flex', alignItems: 'center', fontSize: T.body, fontWeight: 800, color: C.ink, gap: 14 }}>
              <span style={{ fontSize: T.label, fontWeight: 800, color: C.muted, width: 22 }}>{i + 1}</span>{r}
            </div>
            {cols.map((c, j) => {
              if (merged && j === 1 && !c.frame) return null;
              const span = merged && j === 0 && !c.frame ? 2 : 1;
              const cellOn = f >= (c.at[i] ?? Infinity);
              return (
                <div key={j} style={{ flex: span, margin: '0 6px', background: C.card, borderRadius: 16, padding: '0 22px', display: 'flex', alignItems: 'center', fontSize: T.body, fontWeight: 600, color: C.body, lineHeight: 1.3,
                  boxShadow: c.frame ? `0 0 0 4px ${C.accent}` : 'none', opacity: cellOn ? prog(f, c.at[i]) : 0 }}>
                  {c.cells[i]}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

// ── 결정 흐름 막대(간트) ──
export type Seg = { from: number; to: number; who?: string; wait?: boolean };
export type GRow = { title: string; lanes: { name: string; segs: Seg[] }[] };
export type Marker = { row: number; at: number; label: string; show: number; hide?: number };
export type Bracket = { row: number; lane?: number; from: number; to: number; label: string; show: number };

const HATCH = `repeating-linear-gradient(135deg, ${C.muted} 0 3px, transparent 3px 14px)`;

export function Gantt({ rows, u, units = 13, markers = [], brackets = [], top, laneW = 260, rowDim }: {
  rows: GRow[]; u: number; units?: number; markers?: Marker[]; brackets?: Bracket[]; top: number; laneW?: number; rowDim?: boolean[];
}) {
  const f = useCurrentFrame();
  const W = 1712 - laneW;
  const x = (t: number) => laneW + (t / units) * W;
  const LANE = 44, GAP = 34;
  return (
    <div style={{ position: 'absolute', left: 104, top, width: 1712 }}>
      {rows.map((row, ri) => {
        const h = row.lanes.length * (LANE + GAP);
        return (
          <div key={ri} style={{ position: 'relative', height: h + 70, marginBottom: 26, opacity: rowDim?.[ri] ? DIM : 1 }}>
            <div style={{ fontSize: T.body, fontWeight: 800, color: C.ink, marginBottom: 14 }}>{row.title}</div>
            <div style={{ position: 'relative', height: h }}>
              {row.lanes.map((lane, li) => (
                <div key={li} style={{ position: 'absolute', top: li * (LANE + GAP) + 26, left: 0, right: 0, height: LANE }}>
                  <div style={{ position: 'absolute', left: 0, width: laneW - 20, top: 6, fontSize: T.label, fontWeight: 700, color: C.muted }}>{lane.name}</div>
                  <div style={{ position: 'absolute', left: laneW, right: 0, top: LANE / 2 - 1, height: 2, background: C.rule }} />
                  {lane.segs.map((s, si) => {
                    const fill = Math.max(0, Math.min(u, s.to) - s.from);
                    if (fill <= 0) return null;
                    return (
                      <div key={si}>
                        <div style={{ position: 'absolute', left: x(s.from), width: x(s.from + fill) - x(s.from), top: 0, height: LANE, borderRadius: 8,
                          background: s.wait ? HATCH : C.ink, opacity: s.wait ? 0.55 : 1 }} />
                        {s.who && <div style={{ position: 'absolute', left: x(s.from), top: -32, fontSize: T.label, fontWeight: 700, color: C.body, whiteSpace: 'nowrap' }}>{s.who}</div>}
                        {s.wait && <div style={{ position: 'absolute', left: x(s.from) + 12, top: 8, fontSize: T.label, fontWeight: 800, color: C.ink, background: C.bg, padding: '0 8px', borderRadius: 6 }}>대기</div>}
                      </div>
                    );
                  })}
                </div>
              ))}
              {markers.filter((m) => m.row === ri && f >= m.show && u >= m.at).map((m, k) => {
                const o = prog(f, m.show) * (m.hide !== undefined ? 1 - prog(f, m.hide, 14) : 1);
                return (
                  <div key={k} style={{ position: 'absolute', left: x(m.at) - 2, top: 10, height: h, width: 4, background: C.ink, opacity: o }}>
                    <div style={{ position: 'absolute', left: 12, top: -36, fontSize: T.label, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{m.label}</div>
                  </div>
                );
              })}
              {brackets.filter((b) => b.row === ri && f >= b.show).map((b, k) => {
                const o = prog(f, b.show);
                const y = b.lane !== undefined ? b.lane * (LANE + GAP) + 26 + LANE + 10 : h + 6;
                return (
                  <div key={k} style={{ position: 'absolute', left: x(b.from), width: x(b.to) - x(b.from), top: y, opacity: o }}>
                    <div style={{ height: 14, borderLeft: `4px solid ${C.ink}`, borderRight: `4px solid ${C.ink}`, borderBottom: `4px solid ${C.ink}` }} />
                    <div style={{ textAlign: 'center', fontSize: T.label, fontWeight: 800, color: C.ink, marginTop: 6 }}>{b.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** 구간 [a,b] 프레임 동안 0→1 선형 */
export const lin = (f: number, pts: number[], vals: number[]) => interpolate(f, pts, vals, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
