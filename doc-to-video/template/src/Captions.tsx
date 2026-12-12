import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { Caption } from '@remotion/captions';

// 어절 단위 Caption[] 을 문장 단위 페이지로 묶는다. 문장 끝은 . ? ! 로 판단한다.
export function toSentencePages(tokens: Caption[]) {
  const pages: { text: string; startMs: number; endMs: number }[] = [];
  let cur: Caption[] = [];
  for (const t of tokens) {
    cur.push(t);
    if (/[.?!]["”’)]?$/.test(t.text.trim())) { pages.push(flush(cur)); cur = []; }
  }
  if (cur.length) pages.push(flush(cur));
  return pages;
}
const flush = (c: Caption[]) => ({ text: c.map((x) => x.text).join(' ').replace(/\s+/g, ' ').trim(), startMs: c[0].startMs, endMs: c[c.length - 1].endMs });

export function Captions({ tokens }: { tokens: Caption[] }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const page = toSentencePages(tokens).find((p) => ms >= p.startMs && ms < p.endMs + 150);
  if (!page) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div style={{
        maxWidth: 1500, padding: '18px 36px', borderRadius: 12,
        background: 'rgba(17,24,39,0.82)', color: '#fff',
        fontFamily: '"Pretendard Variable", Pretendard, sans-serif', fontSize: 44, fontWeight: 600, lineHeight: 1.4, letterSpacing: -0.4,
        textAlign: 'center',
        // 한글 자막: 어절 중간에서 끊지 않고 공백에서만 줄을 바꾼다. 어절 하나가 폭을 넘치면 그때만 강제로 끊는다.
        whiteSpace: 'normal', wordBreak: 'keep-all', overflowWrap: 'anywhere',
      }}>
        {page.text.split(' ').map((w, i) => <span key={i} style={{ whiteSpace: 'pre' }}>{w}{i < page.text.split(' ').length - 1 ? ' ' : ''}</span>)}
      </div>
    </div>
  );
}
