# Atlassian 지침 채택 근거와 기존 정책 대응

확인일: 2026-10-09 · 공통 정책 버전: `1.1`

공식 지침의 기초 규칙, 콘텐츠, 컴포넌트 용도, 접근성, AI 인터랙션을 대상으로 채택 범위를 정했다. 사이트의 모든 컴포넌트·API를 전수 이식한 문서는 아니다. 공식 개요와 아래 4개 컴포넌트의 상세 사용 지침을 확인했다.

- 폼: 라벨, 입력 구조, 제출과 오류 처리를 확인했다.
- 테이블: 데이터 비교, 반복 행과 접근성을 확인했다.
- 모달: 과업 범위, 닫기와 포커스를 확인했다.
- 툴팁: 보충 설명과 조작 요소의 경계를 확인했다.

드래그 앤 드롭 등 세부 동작이 필요한 컴포넌트는 해당 공식 문서와 프로젝트 구현을 추가 확인한다.

## 영역별 대응

| 영역과 근거 | 기존 상태 | 채택 결과 |
|---|---|---|
| [Foundations](https://atlassian.design/foundations), [Tokens](https://atlassian.design/foundations/tokens) | 디자인 스킬이 토큰과 컴포넌트를 관리한다. | 기존 충족. 시각 토큰 재사용(UI-FOUND-01)에서 기존 규칙을 참조한다. Atlassian 브랜드 값은 도입하지 않는다. |
| [Grid](https://atlassian.design/foundations/grid), [Spacing](https://atlassian.design/foundations/spacing) | 화면별 3안 검토에 공통 배치 규칙과 지원 화면 크기의 경계 검증을 연결해야 한다. | 배치와 읽기 순서(UI-LAYOUT-01), 화면 크기와 긴 콘텐츠(UI-LAYOUT-02)로 보완한다. |
| [Components](https://atlassian.design/components) | 프로젝트별 컴포넌트 매핑이 있다. | 행동·이동·탐색의 선택 근거를 추가한다. Atlaskit API·패키지는 적용 대상이 아니다. |
| [Form usage](https://atlassian.design/components/form/usage) | 입력·권한 검증은 있으나 라벨과 입력 흐름 기준이 여러 문서에 나뉜다. | 입력과 오류 복구(UI-FORM-01), 긴 입력 흐름(UI-FORM-02)을 설계 단계부터 참조한다. |
| [Dynamic table usage](https://atlassian.design/components/dynamic-table/usage) | 다건·예외 검토는 inspection-mode에 있다. | 표와 반복 행(UI-TABLE-01)을 생성 단계와 연결한다. 페이지당 표시할 항목 수는 기존 제품 규칙을 따른다. |
| [Modal dialog usage](https://atlassian.design/components/modal-dialog/usage) | 모달 별도 파일 원칙과 인스펙션 포커스 검토가 있다. | 모달 과업과 포커스(UI-OVERLAY-01)로 선택·구현·조작 검증을 연결한다. |
| [Designing messages](https://atlassian.design/foundations/content/designing-messages) | 상태 검증은 있지만 기존 스낵바 규칙만으로 메시지 위치를 결정할 수 없다. | 로딩·빈 결과, 메시지 위치·지속성을 보완한다. 노출 시간은 변경하지 않는다. |
| [Content](https://atlassian.design/foundations/content), [Date and time](https://atlassian.design/foundations/content/date-time) | general-ux-writing이 문구와 표시 자격을 관리한다. | 공통 콘텐츠 계약을 유지한다. 날짜·시간의 데이터 의미와 확인 경로를 보완한다. |
| [Accessibility](https://atlassian.design/foundations/accessibility), [Motion](https://atlassian.design/foundations/motion) | 라이브러리 사용과 일부 포커스 검토가 있다. | 키보드·대비·모션 축소 검증을 두 스킬에서 공통 적용한다. |
| [AI interaction guidelines](https://atlassian.design/rovo-ui/ai-interaction-guidelines) | AI 명세와 인스펙션 챗봇의 근거·편집 규칙이 있다. | AI 기능이 있을 때 결과 상태와 사용자 제어를 대조한다. Rovo 브랜드와 선제 실행 권한은 도입하지 않는다. |

## 기존 규칙과 충돌할 때

## 갱신 기록

- `1.0` (2026-09-29): 공통 정책과 화면 적용 기록을 도입했다. 소비자는 `prd-to-wireframe`과 `inspection-mode`다. 기존 제품 규칙 파일과 `wireframe-description` 스킬은 변경하지 않았다.

## Vercel Web Interface Guidelines 채택(정책 `1.1`)

- 출처: [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)의 `command.md`, 커밋 `434b7f9`(2026-10-05), MIT 라이선스. 16개 영역 규칙 약 90개와 금지 패턴 14개다.
- 채택 방식: 원문을 실행하지 않는다. 원문 스킬(`web-design-guidelines`)은 매번 최신 원문을 받아 규칙 전체를 대조한다. 그러면 같은 화면이라도 원문이 바뀔 때마다 결과가 달라질 수 있고, 외부 문서가 곧 검토 지시가 된다. 그래서 검토한 규칙만 [코드 점검 신호](code-signals.md)로 옮겨 기존 정책 ID에 붙였다. 원문을 갱신할 때는 커밋 차이만 다시 검토하고 정책 버전을 올린다.

| 원문 영역 | 처리 | 연결 규칙과 이유 |
|---|---|---|
| Accessibility | 채택 | 키보드와 의미 구조(UI-A11Y-01), 이미지와 미디어(UI-MEDIA-01, 신설), 메시지 위치와 지속성(UI-FEEDBACK-01). 제목 단계와 본문 건너뛰기 링크는 앱 셸을 프로젝트가 소유할 때만 본다. |
| Focus States | 채택 | UI-A11Y-01. 서드파티 위젯의 포커스 테두리 제거도 포함한다. |
| Forms | 채택, 일부 조정 | 입력과 오류 복구(UI-FORM-01), 긴 입력 흐름(UI-FORM-02). "요청 시작 전까지 제출 버튼 활성"은 권한·필수 입력 같은 프로젝트 계약이 있으면 계약을 따른다. "placeholder는 `…`로 끝내고 예시 패턴을 보인다"는 미채택이다. `general-ux-writing`이 placeholder를 과업에 필요할 때만 쓰게 하기 때문이다. |
| Animation | 채택 | 움직임의 목적(UI-MOTION-01). `transition: all` 금지와 모션 축소 처리는 확정 신호, `transform`·`opacity` 위주 애니메이션은 권고다. |
| Typography | 일부 채택 | 숫자 열 `tabular-nums`는 표와 반복 행(UI-TABLE-01)에 붙였다. 말줄임표 `…`, 곡선 따옴표, 단위 앞 줄바꿈 없는 공백은 표시할 내용과 문구(UI-CONTENT-01)의 권고 표기로 붙였다. 제목 `text-wrap: balance`는 여러 줄 제목에만 권고한다. |
| Content Handling | 채택, 범위 한정 | 화면 크기와 긴 콘텐츠(UI-LAYOUT-02), 로딩과 빈 결과 구분(UI-STATE-01). 긴 콘텐츠 처리는 사용자 입력·조회 데이터·번역문 같은 가변 텍스트에만 적용한다. 파일럿에서 고정 문구에까지 말줄임을 요구한 지적이 오탐이었다. |
| Images | 채택 | UI-MEDIA-01. 대체 텍스트는 필수, 크기 지정·지연 로딩·우선 로딩은 권고다. |
| Performance | 권고로 채택 | 대량 렌더와 반응성(UI-PERF-01, 신설). 프로토타입에서 관찰된 지연만 결함으로 본다. 자산 연결·글꼴 로딩 최적화는 개발 단계 인계 항목이다. GIF 대체와 짧은 반복 영상의 Safari 소스·정지 대체는 UI-MEDIA-01의 권고 신호로 옮겼다. |
| Navigation & State | 일부 조정 | 탐색과 위치 유지(UI-NAV-01), 행동과 이동 구분(UI-ACTION-01). "URL이 상태를 반영"은 제품 규칙이 없을 때 제안으로 기록하며 결함으로 판정하지 않는다. 파괴적 행동 확인은 `general-ux-writing`의 확인 모달 규칙과 연결한다. |
| Touch & Interaction | 조건부 채택 | UI-ACTION-01, 모달 과업과 포커스(UI-OVERLAY-01). 터치·드래그를 지원하는 프로젝트에서만 본다. 데스크톱 페이지 탄성 스크롤 억제는 정밀 포인터 환경에서만 본다. 제스처 대안(핀치·경로 제스처 포함, 제스처 자체가 과업이면 예외)과 `autoFocus` 제한은 항상 본다. |
| Safe Areas & Layout | 조건부 채택 | UI-LAYOUT-01, UI-LAYOUT-02. safe area는 모바일 전체 화면을 지원할 때만 본다. |
| Dark Mode & Theming | 조건부 채택 | 시각 토큰 재사용(UI-FOUND-01). 다크 테마나 모바일 브라우저를 지원할 때만 본다. |
| Locale & i18n | 일부 조정 | 날짜와 시간(UI-DATETIME-01), UI-CONTENT-01. `Intl` API 사용은 강제하지 않는다. 기존 포맷 함수 재사용을 허용하고, 로케일 명시와 승인된 표기 일치를 본다. 언어 감지와 `translate="no"`는 다국어를 지원할 때만 본다. |
| Hydration Safety | 일부 채택 | 제어 입력의 `onChange`·`readOnly`는 React 공통이라 UI-FORM-01에 붙였다. 날짜 불일치와 `suppressHydrationWarning`은 서버 렌더링 프로젝트에서만 본다. |
| Hover & Interactive States | 채택 | UI-ACTION-01. 디자인 시스템 CSS까지 확인한 뒤 판정한다. |
| Content & Copy | 일부 기존 충족, 일부 채택, 일부 미채택 | 결과가 드러나는 버튼 이름과 복구 방법을 담은 오류 문구는 `general-ux-writing`이 이미 다룬다. 능동형 서술 지침은 이중 피동과 결과가 불분명한 문장을 잡는 권고 신호로 좁혀 붙였다. `general-ux-writing`이 정한 `저장되었습니다` 같은 결과 문구는 대상이 아니다. 개수의 아라비아 숫자 표기는 UI-CONTENT-01의 권고 표기로 붙였다. Title Case, `&` 축약, 2인칭 지침은 영문 UI 표기라 채택하지 않는다. |
| Anti-patterns | 채택 | 14개 모두 위 영역의 신호에 포함했다. 붙여넣기 차단, 확대 차단, `transition: all` 3가지는 코드만으로 확정한다. 앞의 둘은 필수 규칙 위반이고, `transition: all`은 권고 규칙 안의 항목이라 완료를 막지 않는다. 나머지는 디자인 시스템과 동작으로 확정한다. |
