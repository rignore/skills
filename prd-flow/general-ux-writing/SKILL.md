---
name: general-ux-writing
description: 서비스 UI 콘텐츠를 사용자 과업과 근거에 따라 선별·구조화·작성·검토하는 표준 Content Design 및 UX writing 스킬. task-success-map의 콘텐츠 요구사항을 content-map과 양방향 대조해 과업에 필요한 정보·feedback·결과·복구 안내 누락을 막고, 불필요한 설명·시스템 관점 문구·V1/P0/수용 기준·기술 제약의 UI 누출을 차단한다. 사용자가 UX writing 가이드, 마이크로카피, 카피 검토, 콘텐츠 설계, 화면 문구 정리, 정보 충분성 검토, 프로토타입 과잉 텍스트 제거, 내부 정보 노출 점검을 요청하거나 prd-to-wireframe·inspection-mode·wireframe-description이 화면 텍스트를 생성·수정할 때 사용한다.
---

# General UX Writing

서비스 UI 콘텐츠를 결정하고 검증하는 prd-flow 공통 코어다. 문체보다 **표시 필요성**을 먼저 판단한다.

## Hard principles

1. **Decision before writing**: 후보 정보를 작성하기 전에 화면 표시 자격을 판정한다.
2. **Zero-copy default**: 사용자 과업·권리·안전·비용·복구·접근성과 연결되지 않으면 만들지 않는다.
3. **Content firewall**: PRD·정책·수용 기준·구현 제약을 UI 문자열로 직접 복사하지 않는다.
4. **Point of need**: 필요한 정보를 필요한 순간과 위치에만 제공한다.
5. **Evidence over filler**: 근거가 없으면 설명문으로 빈 공간을 채우지 말고 `assumption`으로 분리한다.
6. **Content changes design**: 카피가 장황하면 문장만 줄이지 말고 과업·정보 구조·컴포넌트를 다시 설계한다.
7. **Bidirectional sufficiency**: 모든 문구에 과업 근거가 있어야 하고, 모든 필수 content requirement도 UI에 연결돼야 한다.

## Resource routing

작업에 따라 다음 파일을 읽는다. 화면 생성·프로토타입 검토에서는 task contract와 콘텐츠 관련 참조를 모두 읽는다.

| 작업 | 필수 참조 |
|---|---|
| 사용자·과업·근거 정리 | `references/content-design-process.md` |
| 과업 성공 조건·requirement ID 확인 | `../prd-builder-discovery/references/task-success-contract.md` |
| 표시·숨김·내부 명세 판정 | `references/content-visibility-policy.md` |
| 실제 UI 문구 작성 | `references/ux-writing.md` |
| 자가검증·2차 검토·완료 판정 | `references/evaluation-rubric.md` |
| 회귀·forward-test | `references/benchmark-cases.md` |

## Workflow

### Phase 0 — Content brief

다음을 입력에서 확인한다. 없는 정보는 추측해 확정하지 말고 `assumption` 또는 `unknown`으로 기록한다.

- 사용자·역할·도메인·언어
- 현재 과업과 화면 진입 계기
- 사용자가 내려야 할 결정 또는 다음 행동
- 잘못 이해했을 때의 비용
- 사용자 연구·VOC·분석·법률·안전 근거
- 기존 용어 사전과 도메인 override
- 입력 산출물 종류: PRD, 정책, description, prototype, ticket
- `task-success-map.json`의 대상 task와 required content requirement

단일 카피 수정처럼 범위가 작으면 확인 가능한 항목만 사용하고 진행한다. 프로토타입 생성에서는 brief 없이 다음 단계로 넘어가지 않는다.

### Phase 1 — Content inventory

카피를 쓰기 전에 입력에서 후보 정보를 추출하고 `source_type`을 지정한다.

허용 값:

- `user_evidence`
- `user_task`
- `business_rule`
- `legal_safety_privacy`
- `validation_rule`
- `implementation_constraint`
- `acceptance_criteria`
- `prototype_control`
- `ai_assumption`

### Phase 2 — Visibility gate

`references/content-visibility-policy.md`를 적용해 모든 후보를 다음 중 하나로 판정한다.

- `VISIBLE_PRIMARY`
- `VISIBLE_CONDITIONAL`
- `VISIBLE_ON_DEMAND`
- `A11Y_ONLY`
- `INTERNAL_SPEC`
- `PROTOTYPE_ONLY`
- `DROP`

판정 근거가 없으면 `DROP`한다. 법률·안전·개인정보·비용·복구 불가·AI 결정 설명처럼 사용자 권리와 결과에 영향을 주는 정보는 구현 정보라는 이유만으로 숨기지 않는다.

### Phase 3 — Content map

프로토타입·와이어프레임 작업은 코드 작성 전에 `wireframe/content-map.json`을 생성한다. 최소 스키마:

```json
{
  "version": 1,
  "items": [
    {
      "id": "C-001",
      "screen_id": "screen-01",
      "source_type": "validation_rule",
      "source_ref": ["F-03"],
      "task_id": "TASK-001",
      "requirement_refs": ["TSR-004"],
      "user_task": "점검 날짜 수정",
      "decision": "VISIBLE_CONDITIONAL",
      "trigger": "invalid_date",
      "destination": "inline_error",
      "copy": "점검 날짜를 YYYY-MM-DD 형식으로 입력해주세요.",
      "evidence": "업무 규칙",
      "confidence": "confirmed"
    }
  ]
}
```

계약:

- `VISIBLE_*`는 `user_task`, `destination`, `copy`를 가진다.
- task success map이 있으면 모든 production 항목은 `task_id`, `requirement_refs`를 가진다.
- `delivery: content|mixed`인 required requirement는 production content에 최소 한 번 연결한다.
- production content는 `interaction|system` 전용 requirement를 참조하지 않는다. control label이
  필요하면 해당 requirement를 `mixed`로 정의하거나 별도 content requirement에 연결한다.
- `VISIBLE_CONDITIONAL`은 `trigger`를 가진다.
- `A11Y_ONLY`는 accessible name 또는 live-region 목적을 가진다.
- `INTERNAL_SPEC`, `PROTOTYPE_ONLY`, `DROP`은 production `copy`를 갖지 않는다.
- 화면 코드는 raw PRD가 아니라 승인된 content map만 UI 문자열 소스로 사용한다.

### Phase 4 — Hierarchy and draft

다음 순서로 정보를 구조화한다.

1. 현재 과업
2. 사용자가 내려야 할 결정
3. 결정에 필요한 정보
4. 결과·영향
5. 다음 행동
6. 일부 사용자에게만 필요한 보조 정보

그다음 `references/ux-writing.md`를 적용한다. UI 구조나 컴포넌트가 이미 전달하는 의미를 문장으로 반복하지 않는다.

### Phase 5 — Crit and revision

`references/evaluation-rubric.md`로 필요성·관점·중복·접근성·복구 가능성을 검토한다. 문장 수정만으로 해결되지 않으면 다음을 허용한다.

- 카피 삭제
- 상시 표시를 조건부 또는 on-demand로 전환
- 컴포넌트 제거·분리
- 과업 흐름 변경 제안
- 내부 명세로 재분류

### Phase 6 — Prototype validation

프로토타입 코드가 있으면 실행한다.

```bash
python3 {prd-builder-discovery}/scripts/validate_task_success_map.py \
  {project-dir}/task-success-map.json
python3 scripts/audit_visible_copy.py {wireframe-dir} \
  --content-map {wireframe-dir}/content-map.json \
  --task-map {project-dir}/task-success-map.json \
  --manifest {wireframe-dir}/manifest.json \
  --require-map-coverage
```

Hard fail이 있으면 코드를 수정하고 다시 실행한다. 의미 판단은 독립 2차 검토로 보완한다. 대상 사용자가 `PRD`·`수용 기준`을 과업 용어로 쓰는 제품만 content map의 `domain_terms`로 해제한다. 과업 근거 기록이 필수다(`references/content-visibility-policy.md` §7).

## Domain override contract

도메인 스킬은 본 스킬의 workflow와 visibility taxonomy를 변경하지 않는다. 도메인 스킬은 다음만 override한다.

- 용어 사전
- 규제·안전상 필수 고지
- 상태명과 위험도 표현
- 브랜드 voice·tone
- 도메인 사용자가 실제로 쓰는 전문 용어

`design-system-builder`을 포함한 도메인 스킬은 본 스킬을 먼저 적재하고 override를 나중에 적용한다.

## Done definition

- 모든 표시 텍스트가 content map 또는 명시적 사용자 요청과 연결된다.
- 내부 명세·프로토타입 제어·AI 추정이 production UI에 노출되지 않는다.
- 필요한 법률·안전·접근성·복구 정보가 누락되지 않는다.
- `delivery: content|mixed`인 모든 required requirement가 content map에 연결된다.
- 불필요한 helper·중복 설명·시스템 관점 문구가 없다.
- 정적 검사와 의미 기반 검토가 완료된다.
