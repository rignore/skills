# Task Sufficiency Observation Protocol

## 목적

렌더된 화면과 실제 주행이 `task-success-map.json`의 required requirement를 지원하는지
관찰한다. 이 프로토콜은 과업 계약을 새로 쓰거나 UI 문구를 작성하지 않는다.

## 입력

- `task-success-map.json`
- `wireframe/manifest.json`
- `wireframe/content-map.json`
- persona와 불변 설계 원칙
- 빈·초기 상태 캡처
- 실데이터 주행 로그와 상태 전이 캡처

prd-flow 대상인데 task success map이 없으면 계약 기반 sufficiency 평가는 중단한다. 화면에서
과업을 추정해 확정하지 않는다. 일반 앱은 관찰용 provisional task를 만들 수 있지만 결과에
`UNCONTRACTED`를 표시한다.

## 관찰 단위

모든 finding과 판정은 `task_id`와 `requirement_id`를 가진다. task의 7개 stage를 순서대로
관찰한다.

1. `entry_condition`: 언제 시작해야 하는지 또는 시작 가능한지 알 수 있는가
2. `required_information`: 판단에 필요한 사실을 찾고 이해할 수 있는가
3. `decision`: 어떤 판단을 내려야 하는지와 기준을 이해하는가
4. `action`: 올바른 행동을 발견하고 수행할 수 있는가
5. `feedback`: 접수·진행·실패 상태를 확인하는가
6. `outcome`: 완료 결과와 영향을 이해하는가
7. `error_recovery`: 실패 후 복구·대체 경로·지원 이관을 수행하는가

문구가 존재하는지만 보지 않는다. 위치·시점·시각 위계·interaction과 함께 과업 수행에
사용되는지를 본다.

## 상태 값

| 상태 | 의미 | 필수 근거 |
|---|---|---|
| `OBSERVED_PASS` | 해당 requirement를 실제로 찾거나 수행함 | 캡처 또는 주행 로그 |
| `OBSERVED_FAIL` | 실제 상태까지 도달했지만 완료하지 못함 | 실패 지점 캡처·로그 |
| `NOT_REACHED` | 필요한 상태·데이터에 도달하지 못함 | 시도한 경로와 차단 원인 |
| `NOT_TESTABLE` | 프로토타입이 해당 동작을 구현하지 않음 | manifest·화면 대조 |
| `HUMAN_VALIDATION_REQUIRED` | 이해·신뢰·업무 적합성은 사람 확인 필요 | 확인할 질문과 영향 |
| `UNCONTRACTED` | canonical task map 없이 provisional task로 관찰 | provisional 근거 |

`NOT_REACHED`, `NOT_TESTABLE`, `HUMAN_VALIDATION_REQUIRED`를 pass로 계산하지 않는다.

## 2-pass 적용

- 1패스에서는 entry condition, 빈 상태 안내, 초기 required information을 관찰한다.
- 2패스에서는 decision, action, feedback, outcome, error recovery를 실제 데이터와 상태 전이로
  주행한다.
- 조건부 정보를 1패스에서 보지 못했다는 이유로 누락 판정을 내리지 않는다.
- 동적 requirement는 주행 로그 없이는 `OBSERVED_PASS`나 `OBSERVED_FAIL`로 확정하지 않는다.

## 결과 매트릭스

```markdown
| Task | Requirement | Stage | 상태 | 화면·스텝 | 증거 | Finding |
|---|---|---|---|---|---|---|
| TASK-001 | TSR-004 | action | OBSERVED_PASS | screen-02 / step 3 | run-01#3 | — |
| TASK-001 | TSR-005 | feedback | OBSERVED_FAIL | screen-02 / step 4 | shot-07 | UX-03 |
```

task별로 다음을 집계한다.

- required 총수
- observed pass 수
- observed fail 수
- not reached·not testable 수
- human validation required 수

비율만으로 통과시키지 않는다. 안전·법률·비용·복구 불가 requirement의 fail은 개수와 무관하게
Blocker 후보로 보낸다.

## 변경 라우팅

- content 누락·표현 문제: `general-ux-writing`과 content map
- interaction·feedback 구현 문제: `prd-to-wireframe` manifest와 화면
- goal·applicability·success criterion 문제: `prd-builder-discovery`로 역전파
- 실제 사용자 이해·신뢰 문제: usability test 또는 사용자 확인

UX researcher는 canonical task contract를 직접 수정하지 않는다.
