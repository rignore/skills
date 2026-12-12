# 컨텍스트 팩 규약 — 맥락을 SoT에서 적재한다

근거: `research-basis.md` 근거 4(context divergence — 맥락 없는 평가는 false alarm 양산,
persona·job 그라운딩이 over-application을 상쇄). **이 앱을 "일반 앱"으로 보면 리뷰가
일반론으로 퇴행한다.** 리뷰 시작 전 컨텍스트 팩을 반드시 조립한다.

맥락은 에이전트에 하드코딩하지 않는다 — 프로젝트별 SoT에서 매번 적재한다. 프로젝트가
바뀌면 이 팩만 갈아끼운다.

## 컨텍스트 팩 기본 4요소 + 과업 계약

### 1. 사용자 특성 (persona)

- **SoT**: 대상별 페르소나 문서.
  - prd-flow 프로토타입 → 각 `{project}/gate1/03-personas.md`
  - 제품 프로토타입 → 프로젝트 문서의 사용자 정의
- **필수 추출 항목**: 숙련도(파워유저인가 신규인가), 사용 빈도(매일인가 가끔인가), 사용
  시간대·환경, 동시에 다루는 작업 수, 무엇에 능숙하고 무엇을 질문으로 확인하는가.
- manager 앱 예: 1인 파워유저, 매일 사용, 15~22시 집중, 병렬 AI 세션 다수 관제,
  파일·CLI 능숙하나 판정·역추적이 1인 병목.

### 2. 핵심 니즈·job (JTBD)

- 사용자가 이 화면·플로우로 **완수하려는 job**을 needs-view로 적는다(무엇을 하고 있는가가
  아니라 무엇을 해내려는가). Universal Job Map 8단계로 프레이밍한다:
  define → locate → prepare → confirm → execute → monitor → modify → conclude.
- manager 앱 핵심 job 예: "AI에게 일을 위임하고, 병렬로 도는 실행을 놓치지 않고 관제하며,
  끝난 결과를 검토해 처분한다"(위임→관제→리뷰→완료 루프).
- **SoT**: PRD의 문제 정의·핵심 가치 가설, 핸드오프의 "문제 정의의 씨앗" 절.

### 3. 불변 설계 원칙 (제약 — over-application 방어의 핵심)

- 이 앱이 **의도적으로** 지키는 규칙. 이걸 모르면 의도된 설계를 "위반"으로 오탐한다
  (리서치 최다 실패 모드).
- **SoT**: 콕핏 핸드오프 `_input-handoff.md` §5(불변 원칙 8개), attention 개편
  `00-design-overview.md` §8.
- manager 앱 예:
  - 수집·관측은 읽기 전용, 외부 유입 본문은 표시 전용 → "왜 여기서 바로 편집 안 되나"는
    finding이 아니다(의도된 제약).
  - 앱은 제안까지만, 처분·완료 확정은 사용자 → "왜 자동으로 안 해주나"는 finding이 아니다.
  - 능동 알림 최소화(일정 임박만) → "왜 알림 안 오나"는 finding이 아니다. 대기는 배지·
    브리핑·대기열로만 — 이 표현이 충분한지가 오히려 검토 대상.
  - 다크 테마·파워유저 정보 밀도는 의도된 설계 → "너무 빽빽하다"는 persona 확인 후에만.

### 4. 유저플로우 정의 (주행 대상)

- 리뷰할 핵심 플로우를 스텝 목록으로 명시한다. Cognitive Walkthrough와 Interaction Cost
  주행의 대상이 된다.
- 업무 앱의 매일 반복 플로우 예:
  1. 브리핑에서 오늘 할 일·대기 확인
  2. 업무를 AI에 위임(위임 모달에서 프롬프트 확인·실행)
  3. 세션 보드에서 병렬 실행 관제(어느 게 대기·완료인지)
  4. 완료된 결과 검토·처분, 업무 완료 연동
- 저빈도 플로우(별도): 설정·MCP 등록·회의록 정리 — learnability 가중이 다르다
  (severity-rubric §4).

### 5. Task success contract (prd-flow 필수)

- **SoT**: `{project}/task-success-map.json`
- artifact mapping: `{project}/wireframe/manifest.json`, `{project}/wireframe/content-map.json`
- required requirement마다 `task_id`, `requirement_id`, stage, delivery, success criterion을 추출한다.
- prd-flow 대상인데 task map이 없으면 계약 기반 sufficiency 평가는 중단하고 Discovery로 되돌린다.
- 일반 앱은 유저플로우에서 provisional task를 만들 수 있지만 `UNCONTRACTED`로 표시한다.
- 상세 관찰 상태와 판정은 `task-sufficiency-protocol.md`를 따른다.

## 컨텍스트 팩 조립 산출물

리뷰 시작 시 아래 형식으로 1장 요약을 만든 뒤 finder에 전달한다. finder는 이 팩과
스크린샷만 받는다(생성 맥락·개발 의도는 안 받음 — 격리).

```
## 컨텍스트 팩 — {대상}
### persona: {숙련도·빈도·환경·동시작업}
### 핵심 job (needs-view): {job 1~2개, 8단계 중 어디를 지원해야 하나}
### 불변 원칙 (finding 금지 영역): {의도된 제약 목록}
### 주행 플로우: {스텝 목록, 매일반복/저빈도 구분}
### 과업 계약: {TASK/TSR 목록과 artifact mapping, 없으면 UNCONTRACTED}
```

## 대상별 findings 라우팅 (리뷰 후 기록 위치)

리뷰 결과를 어디에 기록하는지는 대상별 규약을 따른다(사용자 메모리 "수정 요청 로그
라우팅" 준수 — 레이아웃·UX·유저플로우는 원천 필드에 기록).

| 대상 | findings 기록 위치 |
|---|---|
| 제품 프로토타입 | 디자인 시스템 스킬의 policy-feedback (UX·레이아웃·유저플로우의 원천 필드) |
| prd-flow 프로토타입 | `{project}/` 작업 디렉토리 UX 리뷰 노트, 기능 범위 변경이면 prd-sync 역전파 |
