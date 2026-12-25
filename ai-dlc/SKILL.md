---
name: ai-dlc
description: 요구사항 문서(PRD) 하나만 주면 AWS AI-Driven Development Life Cycle(AI-DLC) 워크플로우를 처음부터 끝까지 자동으로 수행하는 스킬. 기획·애플리케이션 설계(INCEPTION — 워크스페이스 감지 → 요구분석 → 유저스토리 → 워크플로우 계획 → 애플리케이션 설계 → 유닛 분할) → 상세설계·구현·테스트(CONSTRUCTION — 유닛별 기능설계·비기능 요구사항(NFR)·인프라설계·코드생성 → 빌드·테스트) → 운영 placeholder(OPERATIONS) 3단계를 INCEPTION 승인 게이트와 CONSTRUCTION 자율 계약(유닛별 완료 조건까지 자율 반복, 파동 병합 게이트 1개)으로 적응적으로 진행하고, aidlc-docs/에 요구사항·설계·코드요약·감사로그를 남긴다. 사용자가 "AI-DLC", "AI DLC", "aidlc", "에이아이 디엘씨", "PRD로 개발 시작", "요구사항으로 워크플로우 돌려줘", "이 PRD로 AI-DLC 진행", "AI-DLC 워크플로우 시작", "PRD부터 코드까지", "요구사항 분석부터 코드 생성까지 자동으로"와 같이 PRD/요구사항 문서를 기반으로 AI-DLC 개발 라이프사이클을 실행하려는 의도를 보이거나 /ai-dlc 로 호출할 때 사용한다. 단순 PRD 작성(prd-builder 계열)이나 와이어프레임 생성(prd-to-wireframe)과는 다르며, 이미 있는 PRD를 입력으로 받아 실제 설계·코드까지 만들어내는 풀 라이프사이클 실행이 목적이다.
---

# AI-DLC 워크플로우 실행 스킬

이 스킬은 **PRD(요구사항 문서)를 입력으로 받아 AWS AI-DLC 워크플로우를 처음부터 끝까지 수행**한다.
방법론 본체와 단계별 상세 규칙은 이 스킬 폴더 안에 모두 번들되어 있다.

## 이 스킬의 구성 (스킬 디렉토리 내부)

```text
<skill-dir>/
├── SKILL.md          # 이 파일 — 진입점
├── workflow.md       # AI-DLC 오케스트레이터(전체 워크플로우 규칙). SoT.
├── rules/            # 단계별 상세 규칙 (workflow.md가 참조하는 본문)
│   ├── common/       #   공통 규칙
│   ├── inception/    #   INCEPTION 단계
│   ├── construction/ #   CONSTRUCTION 단계
│   ├── operations/   #   OPERATIONS(placeholder)
│   └── extensions/   #   확장(security는 질의, TDD·PBT·리뷰·병렬은 기본 켬)
└── templates/        # PRD.md / constraints.md 빈 템플릿, goal.schema.json, research-notes·blocked-report·design-view·pm-questions 템플릿, render-design-view.mjs
```

## STEP 0 — PRD 입력 확보 (가장 먼저)

워크플로우를 시작하기 전에 **이번 작업의 요구사항(PRD)을 먼저 확정**한다. 다음 중 하나로 확보:

1. **현재 작업 디렉토리(또는 그 하위 `prd-flow/{feature_slug}/`)에 `context.json`이 있고, `feature_slug`·`context` 두 필드를 모두 포함한다** → 이 디렉토리를 prd-flow 프로젝트로 간주한다. PRD를 새로 만들거나 붙여넣지 않는다. `rules/inception/prd-flow-import.md`를 로드해 그 절차대로 `context.json`·PRD(Notion)·`tickets/tickets.md`·`wireframe/descs/data.json`을 읽어 요구사항을 가져온다(import). 이 옵션은 2~4와 배타적이다.
2. **사용자가 PRD 파일 경로를 줬다** → 그 파일을 읽어 요구사항 입력으로 사용한다.
3. **사용자가 PRD 내용을 붙여넣었다** → 현재 작업 디렉토리에 `requirements/PRD.md`로 저장한 뒤 입력으로 사용한다.
4. **PRD가 아직 없다** → 워크플로우를 시작하지 않는다. 먼저 `rules/common/question-format-guide.md`를 읽고, 세션 대화에서 다음 경로를 각각의 실제 동작·장점·비용·위험과 함께 설명해 선택받는다: 기존 PRD의 경로 또는 내용을 제공하거나, 별도의 PRD 작성 흐름을 먼저 실행하거나, 사용자가 명시적으로 요청한 경우에만 이 스킬의 템플릿으로 제한된 초안을 만든다. 사용할 수 있는 기존 PRD가 있으면 그 제공을 권고하고, 제품 기획 자체가 비어 있으면 별도의 PRD 작성 흐름을 권고한다. 템플릿 초안이 선택되면 `templates/PRD.md`(와 필요 시 `templates/constraints.md`)를 참고해 필요한 정보를 대화에서 받고 에이전트가 `requirements/PRD.md`를 작성한 뒤 승인받는다. 사용자에게 Markdown 파일을 직접 채우거나 편집하라고 요구하지 않으며, 비어 있는 제품 결정을 에이전트가 발명하지 않는다.

### 상태 태그가 붙은 PRD·사양을 받았을 때 (2026-08-27 신설)

`prd-flow`가 만든 에이전트 사양(`08-ai-agent-spec.md`)에는 항목마다 상태 태그가 붙어 있다. **이 워크플로우가 기획자와 개발자 사이의 개발 쪽을 맡으므로, 태그별로 다르게 다룬다.**

| 태그 | 이 워크플로우가 할 일 |
|---|---|
| `[기획 확정]` | **바꾸지 않는다.** 업무 의미는 확정된 계약이다 |
| `[개발 위임]` | **이 워크플로우가 확정한다.** 기획자가 적은 업무 제약과 수용 기준을 만족하는 기술 계약을 CONSTRUCTION 단계에서 정하고, 무엇을 왜 그렇게 정했는지 산출물에 남긴다 |
| `[확정 · 재검토 대상]` | 확정값으로 구현하되 **재검토 표시를 코드 주석과 산출물에 함께 남긴다** |
| `[미결]` | **진행하지 않고 사용자에게 되돌린다.** 업무 규칙을 이 워크플로우가 추정하면 그 오류는 구현이 끝난 뒤에야 드러난다 |

**업무 규칙을 추정해야 하는 자리를 만나면 멈추고 묻는다.** 무엇이 비었고 누가 답해야 하는지를 함께 전달한다. 이것은 결정 권한 A(범위)다. CONSTRUCTION 자율 모드에서는 그 유닛만 `blocked`로 두고 `blocked-report.md`를 남긴 뒤 다른 유닛을 계속 진행하며, 질문은 유닛 시작 전 일괄 질의나 W3 파동 게이트에서 한다(`rules/common/decision-authority.md`). 판정 기준은 `prd-flow`의 [기획자와 개발자의 책임 경계](../prd-flow/prd-builder-auto/references/planner-developer-rnr.md) §6과 같다.

### 상태 태그가 붙은 PRD·사양을 받았을 때 (2026-08-27 신설)

기획 단계에서 만든 에이전트 사양에는 항목마다 상태 태그가 붙어 있을 수 있다. **이 워크플로우가 기획과 개발 사이의 개발 쪽을 맡으므로, 태그별로 다르게 다룬다.**

| 태그 | 이 워크플로우가 할 일 |
|---|---|
| `[기획 확정]` | **바꾸지 않는다.** 업무 의미는 확정된 계약이다 |
| `[개발 위임]` | **이 워크플로우가 확정한다.** 기획자가 적은 업무 제약과 수용 기준을 만족하는 기술 계약을 CONSTRUCTION 단계에서 정하고, 무엇을 왜 그렇게 정했는지 산출물에 남긴다 |
| `[확정 · 재검토 대상]` | 확정값으로 구현하되 **재검토 표시를 코드 주석과 산출물에 함께 남긴다** |
| `[미결]` | **진행하지 않고 사용자에게 되돌린다.** 업무 규칙을 이 워크플로우가 추정하면 그 오류는 구현이 끝난 뒤에야 드러난다 |

**업무 규칙을 추정해야 하는 자리를 만나면 멈추고 묻는다.** 무엇이 비었고 누가 답해야 하는지를 함께 전달한다. 멈추는 조건은 셋이다.

1. 구현하려면 새로운 업무 규칙을 추정해야 한다.
2. 결과가 요구사항과 맞는지 판단하려면 코드나 프롬프트 내부를 해석해야 한다.
3. 판단 기준의 출처와 적용 조건을 추적할 수 없다.

> 범위에서 제외할 항목이 있으면 `requirements/constraints.md`도 함께 입력으로 읽는다.
> PRD 파일명/개수/형식은 자유다 — 핵심은 "무엇을 만들지"가 문서로 확정되는 것.
> **옵션 1이 적용된 경우**: STEP 1은 그대로 진행하되(Workspace Detection 포함, `workflow.md` 미변경), `workflow.md`의 Requirements Analysis·User Stories 두 단계만 `rules/inception/requirements-analysis.md`/`rules/inception/user-stories.md` 대신 `rules/inception/prd-flow-import.md`의 PART 2/PART 3를 실행한다. 나머지 모든 단계(Workspace Detection, Workflow Planning, Application Design, Units Generation, CONSTRUCTION 등)는 `workflow.md` 그대로 따른다.

### 에이전트 사양을 보완할 때의 표현 양식(N1~N5)

입력받은 기획 사양을 작성·수정할 때 아래 기준을 적용한다. 개발자가 기술 계약을 확정하는 구현 산출물의 범위를 제한하는 규칙은 아니다.


에이전트 사양을 쓰거나 고칠 때는 다음 양식을 따른다. 저장소의 작성 정책과 고정 구조가 있으면 함께 적용한다.

- **N1. 소제목과 개조식:** 절 안을 소제목으로 나누고 요구사항을 개조식으로 쓴다. 긴 문단 하나에 요구사항 여러 개를 이어 쓰지 않는다.
- **N2. 요약문과 설명:** 항목은 「**요약문:** 설명」으로 쓴다. 요약문은 짧은 명사구 또는 한 문장으로 굵게 쓰고, 설명은 조건·주체·동작·실패 처리가 드러나는 완결 문장으로 쓴다. 조건·예외·실패 처리가 여럿이면 상위 항목을 굵은 「~해야 한다」 요구 문장으로 쓰고 하위 항목을 「**라벨:** 설명」으로 나눈다.
- **N3. 표 셀:** 문장이 2개 이상인 셀은 `<br>`로 줄을 나누고 각 줄을 「• **라벨:** 설명」으로 쓴다. Notion에서는 셀 안 줄바꿈으로 옮긴다. 항목이 4개를 넘으면 표 밖 개조식으로 뺀다.
- **N4. 업무 이름:** 발동 경로·상태·사건·전달물은 식별자만으로 쓰지 않고 업무 문구를 대상마다 하나로 고정한다. 사양 본문·판단 목록·설계 문서에서 같은 문구를 쓴다. 기존 식별자로 대조하는 문서·코드가 있으면 업무 문구 뒤 괄호에 식별자를 남긴다. 판단 코드도 첫 등장에 이름을 앞세운다.
- **N5. 내용 보존:** 표현만 바꾼다. 0~9절 고정 구조를 쓰는 사양은 그 구조를 유지하며, 정본에 없는 값을 만들지 않는 정책과 식별자·필드·자료형을 개발자가 정하는 정책을 유지한다. 주체·조건·부정·순서·수량을 바꾸거나 빠뜨리지 않는다. 배경 한두 문장은 줄글로, 순서가 있는 흐름은 번호 목록으로 쓸 수 있다.

개조식 자체를 「문장이 끊겼다」고 판정하지 않는다. 요약문이 명사구인 것은 허용하며, 설명의 완결성은 상위 요구사항과 함께 읽어 확인한다.

## STEP 1 — 오케스트레이터 로드 및 실행

PRD가 확보되면:

1. 이 스킬 폴더의 **`workflow.md` 전체를 읽는다**. 이것이 워크플로우의 Source of Truth다.
2. `workflow.md`가 참조하는 모든 규칙 파일은 이 스킬 폴더의 **`rules/` 하위**에 있다.
   (`common/process-overview.md` → `<skill-dir>/rules/common/process-overview.md` 식으로 해석)
3. `workflow.md`의 지시에 따라 워크플로우를 시작한다:
   - 시작 시 **Welcome 메시지**(`rules/common/welcome-message.md`)를 1회 출력
   - **Workspace Detection** → 그린필드/브라운필드 판정, `aidlc-docs/aidlc-state.md` 생성(또는 있으면 재개)
   - **Requirements Analysis** — STEP 0에서 확보한 PRD를 읽고, 부족한 부분은 PRD·사양·코드 근거로 확인한 기능 설명·영향·trade-off가 포함된 선택지로 세션 대화에서 묻고 사용자의 결정을 에이전트가 Markdown에 기록. 내부 코드의 의미를 근거 없이 발명하지 않음
   - 이후 단계는 `workflow.md`의 적응적 규칙(ALWAYS/CONDITIONAL)에 따라 진행
4. `workflow.md`의 모든 **MANDATORY 규칙**을 그대로 따른다:
   - **INCEPTION 게이트 + CONSTRUCTION 자율 계약**: INCEPTION의 각 단계 완료 시 명시적 승인 게이트(사용자 컨펌 전 다음 단계로 넘어가지 않음). Units Generation 게이트에서 CONSTRUCTION 자율 계약(유닛별 `goal.json`·검증 명령표·회차와 시간 예산·결정 권한 A 목록·테스트 계층표)을 함께 1회 승인받고, 그 뒤 CONSTRUCTION은 `rules/construction/autonomous-unit-loop.md`대로 묻지 않고 진행한다. 사람에게 올리는 것은 결정 권한 A 일괄 질의와 W3 파동 병합 게이트뿐이다(`rules/common/decision-authority.md`). 자율 계약을 승인받지 못하면 단계별 게이트를 두는 supervised 모드로 진행한다
   - **구조 도식을 승인 전에 보여 준다(2026-12-08 신설)**: 전체 구조와 판단 구조(무엇이 실행을 일으키고, 어떤 판단을 어떤 순서로 하며, 모델이 정하는 것과 코드·정책이 정하는 것, 사람 승인이 놓이는 자리)를 그릴 수 있게 되는 가장 이른 시점에 `aidlc-docs/inception/application-design/architecture-overview.md`를 Mermaid로 쓰고 `templates/render-design-view.mjs`로 HTML로 렌더해 사용자에게 보여 준다. 늦어도 Application Design 게이트의 승인 요청 전이며, 구조가 바뀌면 갱신해 다시 보여 준다. 절차는 `rules/inception/application-design.md` 10-A를 따른다
   - 모든 사용자 입력/응답을 `aidlc-docs/audit.md`에 원문 그대로 append(절대 덮어쓰기 금지)
   - 진행 상태를 `aidlc-docs/aidlc-state.md`에 갱신(중단 후 재개 지원)
   - 파일 생성 전 `rules/common/content-validation.md` 검증
   - 결정 질문은 `rules/common/question-format-guide.md`의 대화형 방식. 사용자에게 Markdown이나 `[Answer]:` 편집을 요구하지 않고, 대화에서 결정된 뒤 에이전트가 단계별 decision ledger에 기록
5. **prd-flow import 프로젝트 한정 — CONSTRUCTION 단계 진입 시 재확인**: `aidlc-docs/aidlc-state.md`에 `## Import Source: prd-flow`가 있으면, Application Design·Units Generation·Functional Design을 실행하기 **직전마다** `rules/inception/prd-flow-import.md`의 PART 5(Downstream Propagation Contract)를 다시 로드하고, 그 지시대로 `aidlc-docs/inception/requirements/business-logic-source.md`를 해당 단계의 필수 참고 자료로 함께 읽는다. `workflow.md`·`application-design.md`·`units-generation.md`·`functional-design.md` 자체는 이 규칙을 모르므로(수정 대상이 아님), 각 단계 진입 시점마다 이 트리거 조건을 확인하는 책임은 이 스킬을 실행하는 세션(=이 SKILL.md를 계속 따르고 있는 실행 주체)에 있다.

## 산출물

워크플로우 실행 결과로 작업 디렉토리에 다음이 생성된다:

```text
<작업 루트>/        # 실제 애플리케이션 코드 (aidlc-docs/ 안에 두지 않음)
└── aidlc-docs/     # 문서 전용
    ├── inception/      # 요구사항·유저스토리·설계
    │   └── application-design/architecture-overview.md (+ .html)  # 전체 구조·판단 구조 도식. 승인 전에 사용자에게 보여 준다
    ├── construction/   # 유닛별 설계 + 코드 요약 + 빌드·테스트 지시서
    │   ├── autonomy-contract.md   # Units Generation에서 승인한 자율 계약
    │   ├── unit-state.json        # 유닛 루프 기계 상태(재개 시 이 파일을 읽고 바로 이어감)
    │   ├── {unit}/goal.json       # 완료 조건(doneWhen)·허용 경로·예산
    │   ├── {unit}/design.md       # 기능·비기능·인프라 설계 통합본
    │   ├── {unit}/rulings.md      # 에이전트가 정한 기술 세부(B) 장부
    │   ├── {unit}/research-notes.md  # 실패 회차마다 다음 수정 전 리서치 기록
    │   ├── {unit}/blocked-report.md  # 유닛이 막혔을 때만
    │   └── {wave}/design-view.md (+ .html), pm-questions.md  # 파동 끝 PM 설계 열람 문서와 질문
    ├── aidlc-state.md  # 진행 상태(재개용)
    └── audit.md        # 전체 감사 로그
```

## 주의

- `workflow.md`와 `rules/`는 방법론 본체다 — 실행 중 수정하지 않는다.
- 이 스킬은 **이미 있는 PRD를 받아 설계·코드까지 만드는** 풀 라이프사이클 실행이 목적이다.
  PRD 자체를 새로 기획하는 작업은 `prd-builder` 계열, 화면 와이어프레임은 `prd-to-wireframe`를 쓴다.
- 브라운필드(기존 코드 존재)면 `workflow.md` 규칙에 따라 Reverse Engineering 단계가 먼저 실행된다.
