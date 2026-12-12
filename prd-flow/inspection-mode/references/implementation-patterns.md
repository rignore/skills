# 구현 패턴 — 기반 코드 (SKILL.md Phase 3의 3-1~3-4, 2026-11-17 분리)

> 프로토타입에 설명 모드를 처음 넣거나 InspectionContext, DescTooltip, PolicyIndexPanel, CSS를 고칠 때 읽는다. 디스크립션 본문만 쓰거나 고치는 작업에는 필요 없다.
> 여기 코드는 기본형이다. 실제 구현은 SKILL.md Phase 5-e가 필수이므로 `desc-editing.md`의 SoT+편집 버전으로 대체한다.

### 3-1. InspectionContext — 전역 상태

Plain JavaScript (.jsx) 기준. TypeScript 환경이면 타입 어노테이션만 추가한다.

```jsx
// components/InspectionContext.jsx
import React, { createContext, useContext, useState } from 'react';

const InspectionContext = createContext({ active: false, toggle: () => {}, navigateTo: null });

export function InspectionProvider({ children, navigateTo }) {
  const [active, setActive] = useState(false);
  return (
    <InspectionContext.Provider value={{ active, toggle: () => setActive(p => !p), navigateTo: navigateTo || null }}>
      {children}
    </InspectionContext.Provider>
  );
}

export const useInspection = () => useContext(InspectionContext);
```

App 루트에 Provider + 토글 버튼 + PolicyIndexPanel 주입:

```jsx
// App.jsx (핵심 구조)
import { InspectionProvider, useInspection } from './components/InspectionContext';
import { PolicyIndexPanel } from './components/PolicyIndexPanel';

function InspectionToggle() {
  const { active, toggle } = useInspection();
  return (
    <button className={`insp-toggle${active ? ' active' : ''}`} onClick={toggle}>
      <span className="insp-toggle-dot" />
      {active ? '설명 모드 ON' : '설명 모드'}
    </button>
  );
}

function AppInner() {
  const [activeScreen, setActiveScreen] = useState('screen-01');
  // 패널은 floating card — 콘텐츠 paddingRight 불필요
  // InspectionToggle은 nav bar 우측 끝에 인라인 배치 (marginLeft: auto)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* 와이어프레임 내비게이터 — InspectionToggle은 여기 우측 끝에 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', flexShrink: 0 }}>
        {SCREENS.map(s => <button key={s.id} onClick={() => setActiveScreen(s.id)}>{s.label}</button>)}
        <div style={{ marginLeft: 'auto' }}>
          <InspectionToggle />
        </div>
      </div>
      {/* 화면 렌더 */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <ActiveComponent />
      </div>
      <PolicyIndexPanel onNavigate={setActiveScreen} />
    </div>
  );
}

export default function App() {
  return <InspectionProvider><AppInner /></InspectionProvider>;
}
```

### 3-2. DescTooltip 컴포넌트

- **우클릭(onContextMenu)** → 클릭 위치에 라이트 툴팁 고정 표시(정책 패널과 같은 흰 배경·글자색, 화면과 구분되도록 회색 테두리)
- **배지 번호**: CSS `::before` 기반 — React span 렌더 없음. `data-num` 속성만 설정하면 CSS가 처리
- **DT_CLOSE_ALL 이벤트**: 동시에 하나만 열림 보장
- **POLICY_REVEAL 이벤트**: 툴팁을 열 때 같은 정책을 정책 인덱스 패널에서도 펼친다(Phase 5-c 「핵심 UX — 우클릭 툴팁」)

```jsx
// components/DescTooltip.jsx
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useInspection } from './InspectionContext';
import { DetailBody } from './DetailBody';

const DT_CLOSE_ALL = 'dt:close-all';

export function DescTooltip({ desc, label, num, componentId, children }) {
  const { active } = useInspection();
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const tooltipRef = useRef(null);

  useEffect(() => { if (!active) setShow(false); }, [active]);
  useEffect(() => {
    const handler = () => setShow(false);
    window.addEventListener(DT_CLOSE_ALL, handler);
    return () => window.removeEventListener(DT_CLOSE_ALL, handler);
  }, []);
  useEffect(() => {
    if (!show) return;
    const onOutside = (e) => {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target)) setShow(false);
    };
    document.addEventListener('mousedown', onOutside, true);
    return () => document.removeEventListener('mousedown', onOutside, true);
  }, [show]);
  useEffect(() => {
    if (!show) return;
    const onKey = (e) => { if (e.key === 'Escape') setShow(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [show]);

  if (!active) return <>{children}</>;

  function handleContextMenu(e) {
    e.preventDefault();
    e.stopPropagation();
    const wasShown = show;
    window.dispatchEvent(new CustomEvent(DT_CLOSE_ALL));
    if (!wasShown) {
      // 툴팁 위치 결정 정책:
      //   width  380px 고정 — 우측 공간 부족 시 커서 왼쪽에 표시
      //   height max 60vh  — 하단 공간 부족(커서 아래 60vh 미확보) 시 커서 위에 표시
      const tooltipW = 380;
      const tooltipMaxH = Math.floor(window.innerHeight * 0.6);
      const x = e.clientX + tooltipW > window.innerWidth ? e.clientX - tooltipW : e.clientX;
      const y = e.clientY + 8 + tooltipMaxH > window.innerHeight ? e.clientY - tooltipMaxH : e.clientY + 8;
      setPos({ x, y });
      setShow(true);
    }
  }

  return (
    <div
      className={`dt-wrap${show ? ' dt-wrap--selected' : ''}`}
      data-comp-id={componentId}
      data-num={num || undefined}   // CSS ::before 로 배지 렌더 — span 없음
      onContextMenu={handleContextMenu}
    >
      {children}
      {show && createPortal(
        <div
          ref={tooltipRef}
          className="dt-box"
          style={{ left: pos.x, top: pos.y }}
          onClick={e => e.stopPropagation()}
        >
          {label && <div className="dt-label">{label}</div>}
          {/* 패널과 같은 렌더러를 툴팁 변형으로 쓴다 — 단계·마커 칸·간격 규칙이 같다(3-3, 3-5) */}
          <div className="dt-body">
            <DetailBody body={desc} variant="tooltip" />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
```

> DescTooltip과 PolicyIndexPanel은 같은 `DetailBody`(3-3)를 쓴다. 줄 나누기(`lineParts`)와 단계 규칙을 한 곳에 두어야 툴팁과 패널의 들여쓰기가 갈라지지 않는다. `DetailBody`는 `components/DetailBody.jsx`로 빼서 두 곳에서 import 한다.

### 3-3. PolicyIndexPanel 컴포넌트

**핵심 동작**: 항목 클릭 → 패널 내 아코디언 인라인 확장 + 화면 이동·강조 동시 실행.

**데이터 구조**: `SCREEN_POLICIES`와 `LOGIC_POLICIES` 배열에 `body` 필드 포함. 이 배열이 정책 내용의 단일 진실 소스(SoT). DescTooltip의 `desc` prop과 내용이 일치해야 한다.

```jsx
// components/PolicyIndexPanel.jsx

// 정책 본문의 표기를 시각 구분으로 바꾸는 렌더러다. 표기 문자(대괄호·역따옴표)는 화면에
// 내보내지 않는다. 표기 어휘와 렌더 규격은 3-5의 표가 정본이다.
const TOKEN = /(\{(?:[A-Z]+-\d+[a-z]?|\d+-\d+[a-z]?)\}|\{run:[^}]+\}|`[^`]+`)/g;
const MARKER = /^(?:\d+\.|[-·•◦▪])\s+/;
const HEADER = /^\[[^\]]+\]$/;

// 줄을 단계(level)·마커·글로 나눈다. 앞 공백 2칸이 한 단계다. 마커는 고정 폭 칸에 따로 그리고
// 글은 그 오른쪽에서 시작한다. 글자 폭(ch)으로 들여쓰거나 textIndent 음수로 당기면 한글과 기호의
// 폭이 달라 같은 단계의 글 시작 위치가 어긋나고, 마커 목록에 없는 기호(◦ 등)는 감싸인 줄이 마커
// 아래로 돌아간다(2026-10-16 기획자 지적).
function lineParts(raw) {
  const content = raw.trim();
  const level = Math.floor((raw.length - raw.trimStart().length) / 2);
  const found = content.match(MARKER);
  if (!found) return { level, marker: null, text: content };
  const mark = found[0].trim();
  return { level, marker: mark === '-' ? '·' : mark, text: content.slice(found[0].length) };
}

// 헤더 줄에서 묶음을 열고, 빈 줄이 오거나 그 절의 항목보다 덜 들여쓴 줄이 오면 닫는다.
// 헤더에 딸린 항목과 헤더 밖 항목이 같아 보이면 어느 절에 속한 규칙인지 가릴 수 없다.
// 작성자가 빈 줄을 넣지 않았어도 들여쓰기가 이미 소속을 말하고 있으므로 그것을 읽는다.
function toBlocks(body) {
  const blocks = [];
  let section = null;
  const leadOf = (raw) => raw.length - raw.trimStart().length;
  String(body).split('\n').forEach((raw) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      if (!section && blocks.length && blocks[blocks.length - 1].kind !== 'space') blocks.push({ kind: 'space' });
      section = null;
      return;
    }
    if (HEADER.test(trimmed)) {
      section = { kind: 'section', title: trimmed.slice(1, -1), lines: [], base: null };
      blocks.push(section);
      return;
    }
    if (section) {
      const lead = leadOf(raw);
      if (section.base === null) section.base = lead;
      if (lead >= section.base) { section.lines.push(raw); return; }
      section = null;   // 절의 항목보다 덜 들여쓴 줄 → 절 밖으로 나온 것
    }
    blocks.push({ kind: 'line', raw });
  });
  return blocks;
}

// variant: 'panel' | 'tooltip' — 둘 다 라이트 배경. 클래스 접두만 갈라 글자 크기를 다르게 둔다
export function DetailBody({ body, onLogicClick, variant = 'panel' }) {
  const { runSim } = useInspection();
  if (!body) return null;
  const cls = variant === 'tooltip'
    ? { h: 'dtd-h', l: 'dtd-l', sp: 'dtd-sp', sec: 'dtd-sec', lit: 'dtd-lit' }
    : { h: 'ipd-h', l: 'ipd-l', sp: 'ipd-sp', sec: 'ipd-sec', lit: 'ipd-lit' };

  function inline(text, key) {
    const parts = String(text).split(TOKEN);
    if (parts.length === 1) return text;
    return parts.map((part, index) => {
      const ref = part.match(/^\{([A-Z]+-\d+[a-z]?|\d+-\d+[a-z]?)\}$/);
      if (ref) return <button key={key + '-' + index} className="ipd-ref" onClick={() => onLogicClick && onLogicClick(ref[1])}>{ref[1]}</button>;
      const run = part.match(/^\{run:([^:]+):([^}]+)\}$/);
      if (run) return <button key={key + '-' + index} className="sim-btn" onClick={() => runSim(run[1])}>▶ {run[2]}</button>;
      const literal = part.match(/^`([^`]+)`$/);
      if (literal) return <span key={key + '-' + index} className={cls.lit}>{literal[1]}</span>;
      return part;
    });
  }

  // 단계(lv0·lv1·lv2)마다 들여쓰기·위아래 간격·글자 크기를 달리해 하위 항목이 상위 항목 아래에 묶여 보이게 한다.
  const renderLine = (raw, key) => {
    const { level, marker, text } = lineParts(raw);
    const depth = Math.min(level, 2);
    return (
      <div key={key} className={`${cls.l} lv${depth}${marker ? ' has-mk' : ''}`} style={{ '--lv': depth }}>
        {marker ? <span className="ipd-mk" aria-hidden="true">{marker}</span> : null}
        <span className="ipd-tx">{inline(text, key)}</span>
      </div>
    );
  };

  return (
    <div>
      {toBlocks(body).map((block, index) => {
        if (block.kind === 'space') return <div key={index} className={cls.sp} />;
        if (block.kind === 'line') return renderLine(block.raw, index);
        return (
          <section key={index} className={cls.sec}>
            <div className={cls.h}>{block.title}</div>
            {block.lines.map((raw, k) => renderLine(raw, index + '-' + k))}
          </section>
        );
      })}
    </div>
  );
}

const BACKGROUND_POLICIES = [
  // 각 항목: { num, title, body }  — 기획 배경(왜·무엇). refId·screen·group 없음.
  // 기본 5개: BG-1 배경·문제 / BG-2 목표·핵심 가치 / BG-3 대상 사용자 / BG-4 성과 지표(KPI) / BG-5 확인 필요
  // 내용 SoT는 PRD. body의 {L-n} 토큰 → 로직 탭 참조 칩.
];

const SCREEN_POLICIES = [
  // 각 항목: { num, group, screen, title, componentId, body }
  // body: 정책 전문. [헤더] 줄 → 볼드 헤더, 빈 줄 → 간격, 나머지 → 본문
  // {L-n} 토큰 → 로직 탭 참조 칩 (클릭 시 로직 탭으로 전환)
];

const LOGIC_POLICIES = [
  // 각 항목: { num, title, refId, refScreen, body }
  // refId: 화면에서 확인 → 버튼이 이동할 componentId
];

export function PolicyIndexPanel({ onNavigate }) {
  const { active, runSim } = useInspection();
  const [tab, setTab] = useState('background');   // 배경 탭을 첫 화면으로
  const [openKey, setOpenKey] = useState(null);

  if (!active) return null;

  function navigateTo(screen, componentId) {
    if (onNavigate) onNavigate(screen);
    setTimeout(() => {
      const el = document.querySelector(`[data-comp-id="${componentId}"]`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('pol-pulse', 'dt-wrap--selected');
      setTimeout(() => el.classList.remove('pol-pulse', 'dt-wrap--selected'), 1300);
    }, 80);
  }

  function handleScreenClick(policy) {
    const key = policy.componentId || policy.num;   // 화면 머리는 componentId가 없어 num을 키로 쓴다
    setOpenKey(openKey === key ? null : key);
    if (policy.kind === 'screenHeader') {           // 화면 머리: 강조 없이 화면·단계 이동만
      if (onNavigate) onNavigate(policy.screen);
      if (policy.refSim) runSim(policy.refSim);
      return;
    }
    navigateTo(policy.screen, policy.componentId);
  }

  function handleLogicClick(policy) {
    setOpenKey(openKey === policy.num ? null : policy.num);
    if (policy.refId) navigateTo(policy.refScreen, policy.refId);
  }

  function handleBackgroundClick(policy) {
    // 배경 항목은 컴포넌트에 매이지 않아 화면 이동 없이 아코디언만 토글
    setOpenKey(openKey === policy.num ? null : policy.num);
  }

  function handleLogicRefChip(logicNum) {
    const lg = LOGIC_POLICIES.find(l => l.num === logicNum);
    if (!lg) return;
    setTab('logic');
    setOpenKey(lg.num);
    if (lg.refId) navigateTo(lg.refScreen, lg.refId);
  }

  const isSub = (num) => /[a-z]$/.test(num);
  const GROUPS = [...new Set(SCREEN_POLICIES.map(p => p.group))];

  return (
    <div className="insp-panel">
      <div className="ip-head">
        <span className="ip-title">정책 인덱스</span>
        <span className="ip-count">{tab === 'background' ? BACKGROUND_POLICIES.length : tab === 'screen' ? SCREEN_POLICIES.length : LOGIC_POLICIES.length}개</span>
      </div>
      <div className="ip-tabs">
        <button className={`ip-tab${tab === 'background' ? ' is-active' : ''}`}
          onClick={() => { setTab('background'); setOpenKey(null); }}>배경</button>
        <button className={`ip-tab${tab === 'screen' ? ' is-active' : ''}`}
          onClick={() => { setTab('screen'); setOpenKey(null); }}>화면</button>
        <button className={`ip-tab${tab === 'logic' ? ' is-active' : ''}`}
          onClick={() => { setTab('logic'); setOpenKey(null); }}>로직·계산식</button>
      </div>

      {tab === 'background' && (
        <div>
          <div className="ip-group">기획 배경 (왜·무엇)</div>
          {BACKGROUND_POLICIES.map(policy => (
            <div key={policy.num}
              className={`ip-row${openKey === policy.num ? ' open' : ''}`}>
              <button className="ip-item" onClick={() => handleBackgroundClick(policy)}>
                <span className="ip-num">{policy.num}</span>
                <span className="ip-label">{policy.title}</span>
                <span className="ip-chev">›</span>
              </button>
              <div className="ip-detail">
                <DetailBody body={policy.body} onLogicClick={handleLogicRefChip} />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'screen' && GROUPS.map(group => (
        <div key={group}>
          <div className="ip-group">{group}</div>
          {SCREEN_POLICIES.filter(p => p.group === group).map(policy => (
            <div key={policy.componentId || policy.num}
              className={`ip-row${isSub(policy.num) ? ' ip-row--sub' : ''}${openKey === (policy.componentId || policy.num) ? ' open' : ''}`}>
              <button className="ip-item" onClick={() => handleScreenClick(policy)}>
                <span className="ip-num">{policy.num}</span>
                <span className="ip-label">{policy.title}</span>
                <span className="ip-chev">›</span>
              </button>
              <div className="ip-detail">
                <DetailBody body={policy.body} onLogicClick={handleLogicRefChip} />
              </div>
            </div>
          ))}
        </div>
      ))}

      {tab === 'logic' && (
        <div>
          <div className="ip-group">로직·계산식</div>
          {LOGIC_POLICIES.map(policy => (
            <div key={policy.num}
              className={`ip-row${openKey === policy.num ? ' open' : ''}`}>
              <button className="ip-item" onClick={() => handleLogicClick(policy)}>
                <span className="ip-num">{policy.num}</span>
                <span className="ip-label">{policy.title}</span>
                <span className="ip-chev">›</span>
              </button>
              <div className="ip-detail">
                <DetailBody body={policy.body} onLogicClick={handleLogicRefChip} />
                {policy.refId && (
                  <button className="insp-ref-btn"
                    onClick={() => navigateTo(policy.refScreen, policy.refId)}>
                    화면에서 확인 →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

### 3-4. CSS (wireframe.css 또는 globals.css)

```css
/* 설명 모드 토글 버튼 — nav bar 우측 끝에 인라인 배치 (position: fixed 없음) */
.insp-toggle {
  display: flex; align-items: center; gap: 6px;
  background: #fff;
  border: 1.5px solid rgba(112,115,124,0.32);
  border-radius: 20px; padding: 5px 12px;
  font-size: 12px; font-weight: 600; color: #70737c;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
  transition: background 0.15s, border-color 0.15s, color 0.15s;
  user-select: none; white-space: nowrap;
}
.insp-toggle:hover { background: #f0f2ff; }
.insp-toggle.active { background: #4a71ff; border-color: #4a71ff; color: #fff; }
.insp-toggle-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: currentColor; opacity: 0.7; flex-shrink: 0;
}
.insp-toggle.active .insp-toggle-dot { opacity: 1; animation: insp-dot-blink 1.4s infinite; }
@keyframes insp-dot-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }

/* DescTooltip 래퍼 */
/* 기본 상태: outline과 배지 50% opacity — 콘텐츠 가독성 보호 */
.dt-wrap {
  position: relative;
  outline: 2px dashed rgba(74,113,255,0.28);
  outline-offset: 2px; border-radius: 6px; cursor: context-menu;
  transition: outline-color 0.15s;
}
/* 호버 시 outline 100% */
.dt-wrap:hover { outline-color: rgba(74,113,255,0.55); outline-style: solid; }
.dt-wrap:hover::before { opacity: 1; }
/* 툴팁 활성(선택) 시 100% */
.dt-wrap--selected {
  outline: 2px solid #4a71ff;
  animation: dt-pulse 1.4s ease-in-out infinite;
}
.dt-wrap--selected::before { opacity: 1; }
@keyframes dt-pulse {
  0%, 100% { box-shadow: 0 0 0 3px rgba(74,113,255,0.35); }
  50%       { box-shadow: 0 0 0 7px rgba(74,113,255,0.08); }
}

/* 번호 배지 — data-num 속성 기반 CSS ::before (React span 없음) */
.dt-wrap[data-num]::before {
  content: "[" attr(data-num) "]";
  position: absolute; top: 0; left: 0; z-index: 10;
  background: #4a71ff; color: #fff;
  font-size: 10px; font-weight: 700; line-height: 1.5; letter-spacing: .3px;
  padding: 1px 6px; border-radius: 4px 0 4px 0;
  pointer-events: none;
  opacity: 0.5; transition: opacity 0.15s;   /* 기본 50%, 호버/활성 시 100% */
}

/* 중첩 DescTooltip(세분 넘버링된 하위 표시 정보, .dt-wrap--nested — DescNestContext로 자동 부여)
   — 기본 완전 숨김. 한 섹션에 하위 항목이 여럿이면 배지가 동시에 겹쳐 쌓여 값을 가린다
   (핵심 원칙 5 "중첩 시 가독성", desc-editing.md). 부모(섹션 최상위)는 이 규칙 대상이 아니다. */
.dt-wrap--nested { outline: none; }
.dt-wrap--nested[data-num]::before { opacity: 0; }
.dt-wrap--nested:hover,
.dt-wrap--nested.dt-wrap--selected,
.dt-wrap--nested.dt-wrap--panel-active {
  outline: 2px dashed rgba(74,113,255,0.6); outline-offset: 1px;
}
.dt-wrap--nested:hover[data-num]::before,
.dt-wrap--nested.dt-wrap--selected[data-num]::before,
.dt-wrap--nested.dt-wrap--panel-active[data-num]::before {
  opacity: 1;
}

/* 우클릭 툴팁 박스 — 정책 패널과 같은 라이트 형식(흰 배경·검정 강조·회색 본문)
   - 흰 화면 위에 뜨므로 회색 테두리(1px)로 화면과 구분한다
   - 다크 배경 금지: 강조(.ipd-strong)·변경 표시(.ipd-chg) 같은 공용 클래스가 라이트 기준 색이라
     다크 툴팁에서 검은 글자가 보이지 않는다(2026-10-14 FE 개발자 지적)
   - max-height: 60vh + overflow-y: auto — 긴 desc가 화면을 넘지 않도록 스크롤 제한
   - position 결정 로직(handleContextMenu)과 함께 동작:
       x: 우측 공간 부족 시 커서 왼쪽에 표시
       y: 하단 공간 부족 시 커서 위에 표시 (커서 위 60vh 확보 여부로 판단)
*/
.dt-box {
  position: fixed; z-index: 9999;
  width: 380px; max-width: calc(100vw - 24px);
  max-height: 60vh; overflow-y: auto;
  background: #fff; color: #171719;
  border: 1px solid rgba(112,115,124,0.40);
  border-radius: 10px; padding: 14px 16px;
  box-shadow: 0 8px 28px rgba(0,0,0,0.12);
}
.dt-label { font-size: 11.5px; font-weight: 700; color: #4a71ff; letter-spacing: .3px; margin-bottom: 8px; }
.dt-body { font-size: 12.5px; line-height: 1.65; color: #70737c; }   /* 줄 배치는 DetailBody(tooltip 변형)의 dtd-* 규칙을 따른다 */

/* ─── 정책 인덱스 패널 (floating card) ─── */
.insp-panel {
  position: fixed; top: 56px; right: 16px; z-index: 1050;
  max-width: calc(100vw - 32px);   /* 너비는 인라인 style(드래그 조절)로 제어 */
  max-height: calc(100dvh - 72px); overflow-y: auto;
  background: #fff;
  border: 1px solid rgba(112,115,124,0.20);
  border-radius: 12px;
  box-shadow: 0 8px 28px rgba(0,0,0,0.12);
  padding: 14px;
}
/* 좌측 너비 조절 핸들 — 회색 영역 + ‹ 화살표로 드래그 가능함을 명확히 표시.
   핸들 폭(16px)만큼 .insp-panel의 padding-left를 늘려 콘텐츠와 겹치지 않게 한다. */
.insp-resize {
  position: absolute; left: 0; top: 0; bottom: 0; width: 16px;
  cursor: ew-resize; border-radius: 12px 0 0 12px;
  display: flex; align-items: center; justify-content: center;
  background: var(--semantic-natural-default, #eaebec);
  transition: background 0.15s;
}
.insp-resize::before {
  content: '‹';
  font-size: 16px; font-weight: 700; line-height: 1;
  color: var(--semantic-text-sub, #70737c);
}
.insp-resize:hover { background: rgba(74,113,255,0.18); }
.insp-resize:hover::before { color: var(--semantic-primary-default, #4a71ff); }
.ip-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.ip-title { font-size: 14px; font-weight: 700; color: #171719; }
.ip-count { font-size: 12px; font-weight: 600; color: #4a71ff; background: rgba(74,113,255,0.10); border-radius: 999px; padding: 1px 8px; }
.ip-tabs { display: flex; gap: 4px; margin: 4px 0 8px; }
.ip-tab { flex: 1; padding: 5px 8px; border-radius: 7px; font-size: 12px; font-weight: 600; color: #70737c; background: rgba(112,115,124,0.08); cursor: pointer; border: none; font-family: inherit; }
.ip-tab.is-active { background: #4a71ff; color: #fff; }
.ip-group { font-size: 11.5px; font-weight: 700; color: #70737c; margin: 12px 0 2px; }
.ip-item { width: 100%; display: flex; align-items: center; gap: 8px; background: none; border: none; padding: 7px 8px; border-radius: 8px; cursor: pointer; text-align: left; font-family: inherit; }
.ip-item:hover { background: rgba(74,113,255,0.06); }
.ip-num { font-size: 11px; font-weight: 700; color: #fff; background: #4a71ff; border-radius: 5px; padding: 2px 6px; flex-shrink: 0; }
.ip-label { flex: 1; font-size: 14px; color: #171719; }   /* 기본 본문 텍스트 14px */
.ip-chev { color: #70737c; font-size: 15px; transition: transform .15s; flex-shrink: 0; }
.ip-row.open .ip-chev { transform: rotate(90deg); color: #4a71ff; }
.ip-detail { display: none; padding: 4px 10px 12px 8px; }   /* 본문 왼쪽 = 번호 태그(.ip-num) 왼쪽 */
.ip-row--sub .ip-detail { padding-left: 22px; }                /* 세부 정책(7-1e 등) 본문도 자기 번호 태그 선에서 시작한다 */
.ip-row.open .ip-detail { display: block; }
.ipd-h { font-size: 14px; font-weight: 700; color: #171719; margin: 9px 0 3px; }   /* 소제목도 기본 14px */
.ipd-l { font-size: 14px; line-height: 1.55; color: #70737c; }   /* 기본 본문 14px · 배치는 아래 「본문 위계」 규칙 */
.ipd-sp { height: 6px; }
/* 절 헤더 묶음 — 헤더에 딸린 항목을 세로선으로 묶어 헤더 밖 항목과 갈라 보이게 한다.
   세로선은 글 바깥 여백(왼쪽 -7px)에 그려 절 안의 글이 같은 단계의 다른 글과 같은 선에서 시작하게 한다 */
.ipd-sec, .dtd-sec { position: relative; margin: 12px 0 8px; }
.ipd-sec::before, .dtd-sec::before { content: ""; position: absolute; left: -7px; top: 3px; bottom: 3px; width: 2px; border-radius: 1px; background: rgba(74,113,255,0.28); }
.ipd-sec > .ipd-h, .dtd-sec > .dtd-h { margin-top: 0; }
/* 본문 위계 — 단계(lv0·lv1·lv2)마다 들여쓰기 1.2em. 마커는 고정 폭 칸, 글은 그 오른쪽에서 시작하고
   감싸인 줄도 같은 선에 선다. 같은 단계 사이는 넓게(8px), 하위 단계는 좁게(2px) 띄우고 글자를 한 단계
   작게 해 하위 항목이 상위 항목 아래에 묶여 보이게 한다 */
.ipd-l, .dtd-l { display: flex; align-items: baseline; padding-left: calc(var(--lv, 0) * 1.2em); }
.ipd-mk { flex: 0 0 auto; min-width: 1.2em; color: #a2a5ad; }
.ipd-tx { flex: 1 1 auto; min-width: 0; white-space: pre-wrap; }
.ipd-l.lv0, .dtd-l.lv0 { margin-top: 8px; }
.ipd-l.lv1, .ipd-l.lv2, .dtd-l.lv1, .dtd-l.lv2 { margin-top: 2px; }
.ipd-l.lv1, .ipd-l.lv2 { font-size: 13px; }
.dtd-l.lv1, .dtd-l.lv2 { font-size: 12px; }
.ipd-l:first-child, .dtd-l:first-child, .ipd-h + .ipd-l, .dtd-h + .dtd-l { margin-top: 0; }
/* 화면에 그대로 나오는 문구 칩 — 설명 문장과 실제 문구를 갈라 놓는다 */
.ipd-lit { padding: 1px 5px; background: rgba(23,23,25,0.06); border-radius: 4px; color: #171719; }
.dtd-lit { padding: 1px 5px; background: rgba(23,23,25,0.06); border-radius: 4px; color: #171719; }
.ip-row--sub .ip-item { padding-left: 22px; }
.ip-row--sub .ip-num { background: rgba(74,113,255,0.45); }
.ip-row--sub .ip-label { color: #70737c; font-size: 12.5px; }
.ipd-ref { display: inline-flex; align-items: center; padding: 0 6px; margin: 0 2px; background: #4a71ff; color: #fff; font-size: 11px; font-weight: 700; line-height: 1.6; border: none; border-radius: 999px; cursor: pointer; vertical-align: baseline; font-family: inherit; }
.ipd-ref:hover { opacity: .85; }
.insp-ref-btn { display: inline-block; margin-top: 8px; padding: 4px 10px; background: rgba(74,113,255,0.12); border: 1px solid rgba(74,113,255,0.30); border-radius: 4px; font-size: 11px; color: #4a71ff; cursor: pointer; font-family: inherit; }
.insp-ref-btn:hover { background: rgba(74,113,255,0.22); }

/* 패널 항목 클릭 → 화면 컴포넌트 강조 */
@keyframes polPulse {
  0%   { box-shadow: inset 0 0 0 9999px rgba(74,113,255,.28); }
  100% { box-shadow: inset 0 0 0 9999px rgba(74,113,255,.00); }
}
.pol-pulse { animation: polPulse 1.2s ease-out 1; border-radius: 6px; }
```
