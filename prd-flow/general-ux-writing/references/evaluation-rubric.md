# Content Evaluation Rubric

## 목차

1. 검토 순서
2. Hard fail
3. 의미 평가
4. 2차 검토
5. 완료 기준

## 1. 검토 순서

1. 정적 검사로 확정 가능한 누출을 제거한다.
2. content map 계약을 검증한다.
3. 의미 평가로 필요성·관점·중복을 검토한다.
4. 실제 프로토타입에서 과업과 상태를 확인한다.
5. 가능하면 작성자와 분리된 2차 검토를 수행한다.

## 2. Hard fail

하나라도 있으면 통과시키지 않는다.

- `INTERNAL_SPEC`, `PROTOTYPE_ONLY`, `DROP` 항목이 production UI에 표시된다.
- PRD priority·scope·anchor·acceptance criteria가 UI에 표시된다.
- 모든 production visible string이 content map에 연결되지 않는다.
- `delivery: content|mixed`인 required task requirement가 content map에 연결되지 않는다.
- production content가 존재하지 않는 task 또는 requirement ID를 참조한다.
- 파괴적 행동에 대상·영향·복구 가능성 중 필요한 정보가 없다.
- 입력 요소에 식별 가능한 label 또는 accessible name이 없다.
- 법률·안전·개인정보·비용·AI 결정 관련 필수 결과가 누락된다.
- 서비스 장애를 사용자 입력 오류처럼 표현한다.
- placeholder·TODO·mock 제어 문자열이 노출된다.

## 3. 의미 평가

각 항목을 0~2점으로 평가한다.

| 축 | 0 | 1 | 2 |
|---|---|---|---|
| 필요성 | 과업 근거 없음 | 간접 관련 | 현재 과업에 필수 |
| 시점 | 잘못된 화면·항상 노출 | 일부 사용자에게만 필요 | point of need에 노출 |
| 관점 | 내부 구조·시스템 중심 | 결과는 있으나 행동 불명확 | 사용자 목표·행동·결과 중심 |
| 간결성 | 중복·filler | 일부 축약 가능 | 삭제 가능한 표현 없음 |
| 복구 | 막다른 상태 | 일반적 재시도 | 가능한 구체 행동·대체 경로 |
| 신뢰 | 추측을 사실화·책임 전가 | 표현 일부 모호 | 근거·불확실성·책임이 정확 |
| 접근성 | label·상태 전달 부족 | 보조 설명 일부 부족 | 과업에 충분하고 과잉 없음 |

0점이 하나라도 있으면 수정한다. 평균 점수만으로 hard fail을 상쇄하지 않는다.

## 4. 2차 검토

검토자에게 다음만 제공한다.

- 사용자·과업·화면 맥락
- content map
- 렌더된 화면 또는 코드
- glossary와 필수 법률·안전 요구

작성자의 예상 답, 발견한 결함 목록, 수정 의도는 제공하지 않는다. 검토자는 다음을 반환한다.

- 노출 등급 변경 제안
- 삭제 가능한 텍스트
- 누락된 필수 정보
- 시스템 관점 표현
- 사용자 테스트가 필요한 가정

## 5. 완료 기준

### 정적 기준

- 내부 정보 누출 0건
- 미승인 visible copy 0건
- placeholder·mock marker 0건
- content map schema 위반 0건

### 의미 기준

- 모든 visible copy가 user task 또는 필수 권리·안전 근거와 연결된다.
- 모든 required content requirement가 적절한 시점의 production content에 연결된다.
- 근거 없는 helper·설명문이 없다.
- 사용자가 해결할 수 있는 오류에는 구체적인 복구가 있다.
- 사용자가 해결할 수 없는 오류에는 정보 보존·대체 경로가 있다.
- 필요한 상태만 카피를 가지며, 상태 존재만으로 filler를 만들지 않는다.

### 테스트 기준

- 사용자가 화면 목적과 다음 행동을 설명한다.
- 사용자가 행동 결과를 예측한다.
- 오류 후 복구하거나 지원 경로를 찾는다.
- 내부 용어를 사용자 개념으로 오해하지 않는다.
