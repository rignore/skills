# Task Success Contract

## 목적

`task-success-map.json`은 사용자가 V1 과업을 완료하기 위해 필요한 조건과 경험을 정의하는
상위 계약이다. UI 문구나 컴포넌트를 지정하지 않는다. `prd-builder-discovery`가 생성하고,
`prd-to-wireframe`, `general-ux-writing`, `ux-researcher`가 같은 requirement ID를 소비한다.

## 소유권

| 책임 | 소유자 |
|---|---|
| 사용자·목표·V1 과업과 성공 조건 정의 | `prd-builder-discovery` |
| 화면·interaction·content artifact 매핑 | `prd-to-wireframe` |
| content 요구사항의 표시 방식과 문구 | `general-ux-writing` |
| 렌더된 경험에서 수행 가능성 관찰 | `ux-researcher` |

하위 스킬은 `goal`, `stage`, `applicability`를 임의로 바꾸지 않는다. 변경이 필요하면
Discovery 산출물로 역전파한다.

## 위치와 최소 스키마

작업 디렉터리 루트의 `task-success-map.json`에 저장한다.

```json
{
  "version": 1,
  "tasks": [
    {
      "id": "TASK-001",
      "persona": "운영 담당자",
      "goal": "연결이 끊긴 카메라의 탐지 공백에 대응한다",
      "frequency": "recurring",
      "failure_possible": true,
      "source_ref": ["EP-03"],
      "requirements": [
        {
          "id": "TSR-001",
          "stage": "entry_condition",
          "statement": "카메라 연결 끊김이 감지되어야 한다",
          "applicability": "required",
          "delivery": "system",
          "success_criterion": "대상 카메라와 발생 시각을 식별한다",
          "evidence": "확정된 기능 정책",
          "confidence": "confirmed"
        },
        {
          "id": "TSR-002",
          "stage": "required_information",
          "statement": "대상·발생 시각·탐지 영향을 확인한다",
          "applicability": "required",
          "delivery": "content",
          "success_criterion": "사용자가 영향 범위를 설명한다",
          "evidence": "운영 담당자 JTBD",
          "confidence": "confirmed"
        }
      ]
    }
  ]
}
```

## 단계 계약

모든 task는 다음 7개 stage를 각각 하나 이상 가진다.

1. `entry_condition`: 과업을 시작할 수 있거나 시작해야 하는 조건
2. `required_information`: 판단 전에 알아야 할 사실·상태·제약
3. `decision`: 사용자가 내려야 할 선택 또는 판단
4. `action`: 목표를 향해 수행해야 할 행동
5. `feedback`: 행동 접수·진행·실패 상태를 확인하는 방법
6. `outcome`: 완료 결과와 사용자에게 미치는 영향
7. `error_recovery`: 실패 후 복구·대체 경로·지원 이관

해당되지 않는 stage도 생략하지 않는다. `applicability: "not_applicable"`과 구체적인
`rationale`을 기록한다. `failure_possible: true`이면 `error_recovery`에 최소 하나의
`required` requirement가 있어야 한다.

## Requirement 규칙

- `id`는 전체 파일에서 고유한 `TSR-{n}` 형식으로 쓴다.
- `applicability`는 `required` 또는 `not_applicable`만 허용한다.
- `required`는 `statement`, `delivery`, `success_criterion`, `evidence`, `confidence`를 가진다.
- `not_applicable`은 `rationale`을 가진다. filler를 만들기 위해 억지 요구사항을 추가하지 않는다.
- `delivery`는 다음 기준으로 정한다.

| 값 | 의미 |
|---|---|
| `content` | 문구·값·accessible name만으로 충족되는 정보 요구 |
| `interaction` | 별도 필수 문구 없이 control 동작·navigation으로 충족되는 요구 |
| `system` | UI control이 아닌 상태 보존·결과 생성·권한 적용 같은 제품 행동 |
| `mixed` | content와 interaction 또는 system이 함께 있어야 충족되는 요구 |

버튼·링크 label이 행동 발견과 결과 예측에 필요한 action requirement는 보통 `mixed`다.
단순히 control이 동작하는 것만 요구할 때만 `interaction`을 쓴다.
- `system`은 사용자가 관찰할 수 있는 상태 보존·결과 생성·권한 적용 같은 제품 행동을 뜻한다.
  backend 구현 방식이나 운영 파라미터를 적는 칸이 아니다.
- `confidence`는 `confirmed`, `assumption`, `unknown` 중 하나다.
- UI 컴포넌트명과 정확한 카피는 작성하지 않는다.
- PRD priority, backend·API·DB 구조, 구현 timeout, 자동 retry 횟수는 task requirement에
  그대로 쓰지 않는다. 사용자 성공에 영향이 있으면 "일시적 실패를 자동 처리한 뒤 성공 또는
  복구 가능한 실패 상태를 전달한다"처럼 관찰 가능한 결과로 변환하고 정확한 값은
  `INTERNAL_SPEC`에 남긴다.
- 법률·계약상 SLA처럼 사용자가 알아야 하는 시간 제한은 예외다. 이 경우 사용자 영향과 근거를
  함께 기록한다.

## 하위 artifact 매핑

### Content map

`content-map.json`의 production 항목은 다음 필드를 가진다.

```json
{
  "task_id": "TASK-001",
  "requirement_refs": ["TSR-002"]
}
```

`delivery`가 `content` 또는 `mixed`인 required requirement는 production content 항목에
최소 한 번 연결한다.
production content 항목이 `interaction` 또는 `system` 전용 requirement를 참조하면 계약
위반이다.

### Manifest

`manifest.json`의 screen 또는 component에 `requirement_refs`를 기록한다. `delivery`가
`interaction`, `system`, `mixed`인 required requirement는 최소 한 번 연결한다.

## 완료 게이트

- V1 task가 모두 존재한다.
- task마다 7개 stage가 명시돼 있다.
- 근거 없는 확정값이 없다.
- 모든 required requirement가 content map 또는 manifest의 올바른 delivery surface에 매핑된다.
- 하위 artifact에서 발견한 요구 변경은 Discovery로 역전파됐다.
