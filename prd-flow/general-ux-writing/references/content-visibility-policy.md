# Content Visibility Policy

## 목차

1. 판정 원칙
2. 노출 등급
3. 판정 질문
4. 출처별 라우팅
5. 내부 제약 변환
6. 사용자 관점 변환
7. Leakage guard

## 1. 판정 원칙

문구의 품질보다 존재 이유를 먼저 검증한다. 사용자 과업 근거가 없는 후보의 기본값은 `DROP`이다.

다만 다음은 명확한 사용자 연구가 없어도 표시 필요성을 우선 검토한다.

- 생명·신체·산업 안전
- 개인정보·보안·동의
- 비용·계약·자동 결제
- 복구할 수 없는 행동
- 법률상 고지
- 접근성
- 자동화·AI 결정이 사용자 권리나 결과에 미치는 영향

## 2. 노출 등급

| 등급 | 용도 | production UI | 필수 필드 |
|---|---|---:|---|
| `VISIBLE_PRIMARY` | 현재 과업에 대부분 필요 | 예 | user_task, destination, copy |
| `VISIBLE_CONDITIONAL` | 오류·권한·상태 분기에서 필요 | 조건부 | user_task, trigger, destination, copy |
| `VISIBLE_ON_DEMAND` | 일부 사용자에게만 필요 | 요청 시 | user_task, destination, copy |
| `A11Y_ONLY` | accessible name·live region | 보조기술 | destination, copy |
| `INTERNAL_SPEC` | 정책·로직·acceptance criteria | 아니오 | destination |
| `PROTOTYPE_ONLY` | 시나리오·mock 제어 | dev-only | trigger, destination |
| `DROP` | 중복·근거 없음·장식 filler | 아니오 | reason |

## 3. 판정 질문

순서대로 판정한다.

1. 이 정보가 사용자의 현재 과업과 연결되는가?
2. 없으면 사용자가 행동·판단·복구를 실패하는가?
3. 비용·권리·안전·복구 가능성에 영향을 주는가?
4. 지금이 적절한 노출 시점인가?
5. 사용자가 대응하거나 선택할 수 있는가?
6. 시각 구조·label·CTA·상태가 이미 같은 의미를 전달하는가?
7. 내부 구현 이유를 사용자에게 설명하고 있지 않은가?
8. 필요한 대상이 일부라면 on-demand 또는 conditional로 낮출 수 있는가?

1~3이 모두 아니면 `DROP`한다. 6이 예이면 중복 문구를 제거한다. 7이 예이면 `INTERNAL_SPEC`으로 보낸다.

## 4. 출처별 라우팅

| source_type | 기본 등급 | 예외 |
|---|---|---|
| `user_evidence` | 과업에 따라 visible 후보 | 현재 화면과 무관하면 DROP |
| `user_task` | `VISIBLE_PRIMARY` 후보 | UI 자체가 충분하면 별도 설명 DROP |
| `business_rule` | `INTERNAL_SPEC` | 사용자 선택·결과에 영향 시 결과만 visible |
| `legal_safety_privacy` | visible 우선 검토 | 상세 법조문은 on-demand |
| `validation_rule` | `VISIBLE_CONDITIONAL` | 입력 전에 알아야만 성공하면 helper |
| `implementation_constraint` | `INTERNAL_SPEC` | 사용자 대기·비용·복구에 영향 시 결과만 visible |
| `acceptance_criteria` | `INTERNAL_SPEC` | 직접 노출 금지 |
| `prototype_control` | `PROTOTYPE_ONLY` | production build 진입 금지 |
| `ai_assumption` | `DROP` | 가설 검증용 prototype note로만 유지 |

## 5. 내부 제약 변환

구현 수치나 정책명을 그대로 보여주지 말고 사용자 결과를 판정한다.

| 내부 입력 | 판정 | 사용자 surface |
|---|---|---|
| API timeout 30초 | INTERNAL_SPEC | 기본 미표시 |
| 실제 처리가 최대 30초 걸림 | VISIBLE_PRIMARY 또는 CONDITIONAL | `처리에 최대 30초가 걸립니다.` |
| 최대 3회 자동 재시도 | INTERNAL_SPEC | 미표시 |
| 재시도 종료 후 사용자 조치 필요 | VISIBLE_CONDITIONAL | 실패 결과 + 다음 행동 |
| 동일 설비 유형만 검색 | INTERNAL_SPEC 기본 | 결과 해석·필터 선택에 중요할 때만 결과 기준 표시 |
| P0·V1·수용 기준 | INTERNAL_SPEC | 미표시 |
| 삭제 후 복구 불가 | VISIBLE_CONDITIONAL | 확인 모달에 결과 표시 |

## 6. 사용자 관점 변환

다음 변환을 적용한다.

| 시스템 관점 | 사용자 관점 |
|---|---|
| 시스템에서 데이터를 조회합니다 | 필요한 경우 진행 상태 `불러오는 중`만 표시 |
| 데이터가 존재하지 않습니다 | 실제 대상 + 가능한 다음 행동. 행동이 없으면 상태만 표시 |
| 설정된 정책에 따라 제한됩니다 | 사용자가 할 수 있는 선택 또는 제한 결과 표시 |
| 권한 검증에 실패했습니다 | 권한이 없다는 결과와 요청·이동 경로 표시 |
| API 요청 처리에 실패했습니다 | 사용자가 할 수 있는 복구 행동 표시 |

서비스가 고쳐야 하는 문제를 사용자 오류처럼 쓰지 않는다. 사용자가 해결할 수 없으면 반복 재시도를 강요하지 말고 상태·보존 여부·다음 지원 경로를 설명한다.

## 7. Leakage guard

### Production UI 금지 표식

- `P0`, `P1`, `P2`, `V1`, `V2`
- `EP-`, `F-`, `D-`, `K-`, `OQ-`, `TC-`
- `PRD`, `수용 기준`, `acceptance criteria`, `[개발 위임]`
- `TODO`, `TBD`, `mock`, `dummy`, `{placeholder}`
- `prototype simulator`, `시나리오 실행`, 검토자용 상태 전환 설명

### 도메인 용어 허용 목록 (`domain_terms`)

제품의 실제 사용자가 금지 표식과 같은 말을 과업 용어로 쓰는 경우가 있다. 예를 들어 PM·개발자가 쓰는 협업 대시보드는 PRD 문서와 티켓의 수용 기준을 화면에 보여 주는 것이 과업 자체다. 이때만 content map 최상위에 `domain_terms`를 두어 해당 용어의 hard fail을 해제한다. 기본값은 허용 목록 없음이며, 목록이 없으면 금지 표식은 모든 화면에서 hard fail이다.

```json
{
  "version": 1,
  "domain_terms": [
    {
      "term": "PRD",
      "rules": ["internal-artifact"],
      "user_task": "티켓·문서 목록에서 근거 PRD를 찾아 연다",
      "justification": "대상 사용자인 PM·개발자가 요구사항 문서를 PRD라는 이름으로 찾는다"
    }
  ],
  "items": []
}
```

규칙은 5가지다.

- `user_task`와 `justification`은 필수다. 사용자가 어떤 과업에서 이 용어를 보고 행동하는지, 대상 사용자가 실제로 이 용어를 쓴다는 근거가 무엇인지를 적는다. 둘 중 하나라도 비면 scanner가 `domain-term-justification-required` 오류를 내고 그 항목을 적용하지 않는다.
- `rules`는 해제할 hard 규칙 이름이다. 생략하면 `internal-artifact`만 해제한다. `term`이 지정한 규칙에 실제로 걸리지 않으면 `domain-term-no-match` 오류를 낸다. 오타나 쓸모없는 항목이 조용히 남지 않게 하려는 장치다.
- 해제 범위는 목록에 적은 용어와 정확히 같은 일치 부분뿐이다. 공백과 대소문자 차이는 무시한다. `PRD`를 허용해도 같은 문구 안의 `수용 기준`은 따로 등록하지 않으면 여전히 hard fail이다.
- 해제할 수 있는 규칙은 `internal-artifact`(PRD·수용 기준 등)와 `draft-marker`(mock 등) 2가지다. `P0`·`V1`·`OQ-1` 같은 우선순위·범위·PRD 앵커 표식과 프로토타입 제어 문구는 사용자 과업 용어가 될 수 없으므로 scanner가 `domain-term-rules` 오류로 거부한다. 등록이 필요해 보이면 화면이 내부 명세를 노출하고 있는지부터 다시 판정한다.
- 허용 목록은 경고 규칙(`technical-jargon` 등)을 해제하지 않는다. 기술 용어는 아래 "기술 용어 경고"의 기준에 따라 의미 검토에서 판정한다.

### 기술 용어 경고

`API`, `DB`, `schema`, `payload`, `endpoint`, `timeout`, `retry`, `backend`, `frontend`는 대상 사용자가 실제로 쓰며 과업에 필요하다는 근거가 있을 때만 허용한다.

### Prototype controller와 목업 데이터

- user surface와 별도 파일로 둔다.
- 파일 첫 줄에 `/* data-prototype-only */` marker를 둔다.
- `data-prototype-only="true"`를 부여한다.
- production build에서 제거되는 조건을 둔다.
- content map에는 `PROTOTYPE_ONLY`로 기록하고 production copy를 두지 않는다.
- 목업 데이터 파일(시나리오 데이터, 문서 본문 예시)도 같은 marker를 둔다. 문서 뷰어가 보여 주는 PRD 본문처럼 제품에서는 사용자 데이터로 바뀌는 내용은 화면 문구가 아니기 때문이다.
- marker가 첫 줄에 있는 파일은 scanner가 금지 표식·경고·content map 대조를 모두 건너뛴다. scanner는 건너뛴 파일을 `SKIPPED … [prototype-only]`로 출력한다. 그 대가로 이 파일 안의 문자열은 검사하지 않으므로, 제품 화면 문구를 marker 파일에 두지 않는다.
