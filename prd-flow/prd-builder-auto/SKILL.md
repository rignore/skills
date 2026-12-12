---
name: prd-builder-auto
description: prd-builder-discovery로부터 호출되어 Auto Phase(솔루션 발산 / 상세화 / 항목 재작업)를 페르소나·가드레일 다층 검증으로 자동 진행하는 스킬. Hard Stop 트리거 7종(사양 충돌·페르소나 분기·Silent Default 누적·Devil critical·범위 이탈·Design Lint·에이전트 인계 불가)과 Silent Default 감지기로 사람 개입이 필요한 시점만 정확히 포착해 거시 개입을 요청한다. 사용자가 "Auto Phase", "자동 진행", "Hard Stop", "Silent Default", "솔루션 발산", "솔루션 매트릭스", "PRD 상세 자동 작성", "항목 재작업", "페르소나 다관점 검토"와 같은 키워드를 언급하거나, prd-builder-discovery 워크플로우 내부에서 자동 위임으로 호출될 때 사용한다. 단독 실행보다는 prd-builder-discovery의 의존 스킬로서 호출되는 게 표준이지만, 기존 PRD의 특정 섹션만 자동 재생성할 때 단독 호출도 가능.
---

# PRD Builder · Auto

## 작성 단계 글쓰기 규칙 (2026-11-05)

사람이 읽고 판단하거나 실행할 문서를 쓸 때는 `editorial-reviewer` 스킬 폴더의 `references/writing-stage-rules.md`를 먼저 읽고 쓰는 동안 적용한다. 항목 나열, 코드 표기, 문장 습관, 기계 검사 후보 처리, 사실 대조 기준이 그 파일에 있다. 그 스킬이 없으면 이 절은 건너뛴다. 이 절의 고정 양식과 부딪치면 이 스킬의 양식을 따른다. 이 절차는 작성자의 자체 점검이며 정식 가독성 검토 호출이 아니다.

## 가독성 검토 호출 범위 (2026-11-04)

`editorial-reviewer` 호출은 [공통 호출 정책](../../editorial-reviewer/references/invocation-policy.md)을 먼저 따른다. 사용자가 해당 문서의 생성·작성·수정·Notion 업로드 또는 가독성 검토를 직접 요청한 경우에만 적용한다. 아래의 필수 검토·초안 완성·단계 종료·공유 직전 조항은 이 조건을 충족할 때만 유효하다. 스킬 내부에서 부수적으로 만든 문서는 검토하지 않는다. 짧은 공지·메시지·PR 설명은 기본 문장 점검만 하며 직접 가독성 검토를 요청하면 정식 검토한다. 부분 수정은 변경 구절과 연결 문맥만 보고 같은 판본·범위의 검토는 재사용한다.


`prd-builder-discovery`의 의존 스킬. 사람 개입 없이 페르소나·가드레일 다층 검증으로 PRD 세부 항목을 자동 생성한다. Hard Stop 트리거 7종과 Silent Default 감지기를 항상 켜둔다.

## 핵심 원칙

1. **자동 진행이 기본**: 사용자에게 직접 묻지 않는다. 가드레일·페르소나 합의로 결정 → decision-log에 기록
   - **예외: 상세화(backward) 산출물은 사용자 합의 게이트를 거친다(2026-09-26 반영).** Epic·에이전트 사양·우선순위·KPI·QA 리스트·과업 성공 계약은 단위(절·표·Epic)별로 초안을 내고 사용자와 합의한 뒤에만 독립 검토와 다음 산출물로 넘어간다. 판단이 갈리는 항목은 선택지와 권고를 붙여 AskUserQuestion으로 정리한다. 이유: 2026-09-25 에이전트 사양 219줄을 혼자 쓰고 검토까지 돌린 뒤 사용자가 "설계하는 부분도 나랑 인터랙션하면서 진행해야지"라고 지적했다. 사업화가 목적인 프로젝트에서 사용자가 설계 내용을 알아야 하므로 자동 진행은 발산·정합 검토·문구 교정에만 적용한다
2. **Hard Stop은 예외**: 7개 트리거 중 하나라도 발동되면 즉시 중단하고 prd-builder-discovery에 사용자 호출 요청
3. **Silent Default는 추적 가능**: PRD 입력에 명시되지 않은 결정이 발생하면 반드시 decision-log에 기록. Macro Gate 2에서 사용자가 일괄 검토
4. **격리 컨텍스트 가정**: 부모 대화를 못 본다. 입력 파일과 본 SKILL.md의 규칙만으로 의사결정
5. **모드 분리**: 솔루션 발산 / 상세화 / 항목 재작업 — 세 모드의 입출력과 동작이 다름

## 호출 인터페이스

`prd-builder-discovery`가 다음 형식으로 호출:

```
prd-builder-auto 호출
  mode: forward | backward | rework
  working_dir: ./prd-flow/{feature-slug}/
  context: general  (context.json에서 읽음, 기본값 general)
  agent_collaboration: with_developer | solo | null  (context.json에서 읽음)
  rework_target: {파일 경로} (rework 모드에서만)
  silent_default_threshold: 3 (기본값, 호출 시 변경 가능)
```

**context.json 우선**: 호출 인자보다 working_dir의 `context.json`이 진실의 원천(SoT). 두 값이 다르면 context.json 우선.

**`agent_collaboration`**: 에이전트 판단 로직을 **누가 받아 구현하는지**를 기록한다. `"with_developer"`면 다른 사람이, `"solo"`면 `ai-dlc` 워크플로우가 받는다. 작성 주체와 무관하게 에이전트 사양은 `../shared/references/agent-spec-requirements-template.md`와 `references/planner-developer-requirements-boundary.md`를 함께 적용한다. 개발자가 정할 구현 상세는 사양에서 삭제하고, 에이전트의 동작·상호작용·권한·실패·기록·평가 요구사항만 남긴다.

| 모드 | 입력 | 출력 |
|---|---|---|
| `forward` (솔루션 발산) | `gate1/01·02·03.md` | `auto-forward/04·05.md` |
| `backward` (상세화) | `gate1/` 전체 + `gate1.5/06.md` | `auto-backward/07~12.md` |
| `rework` (항목 재작업) | 재작업 대상 파일 1개 + 관련 컨텍스트 | 재작업 대상 파일 수정본 |

## 페르소나 그룹

기존 `prd-builder/reviewers/` 정의를 재사용. 모드별로 호출 조합이 다르다.

| 페르소나 | forward | backward | rework |
|---|---|---|---|
| Product Lead | ✅ | ✅ |
| UX Researcher | ✅ | ✅ |
| Staff Engineer | ✅ | 조건부 |
| AI Agent Engineer | 조건부 (AI 기능 시) | 조건부 | 조건부 |
| Mobile Engineer | 조건부 (모바일 시) | 조건부 | 조건부 |
| QA Lead | — | ✅ | 조건부 |
| Data Analyst | — | ✅ (KPI 시) | 조건부 |
| Paranoid Reviewer (Devil's Advocate) | ✅ | ✅ |
| Editorial Reviewer | — | 직접 요청 조건에 해당할 때만 | 직접 요청 조건에 해당할 때만 |

각 페르소나 정의는 기존 `prd-builder/reviewers/<persona>.md`를 직접 Read로 적재한다.

**컨텍스트별 페르소나 조정**:
- **General 모드**: 일반 페르소나만. 도메인 페르소나 추가 없음

## 모드별 작업 흐름

### Mode A · Forward (솔루션 발산)

1. `gate1/` 3개 파일 적재
2. 메인 문제 + 핵심 가치 + 메인 페르소나의 JTBD를 입력으로 페르소나 그룹에 솔루션 후보 발산 요청
3. 후보 5~8개를 평가 차원 4개(문제 해결도 / 구현 복잡도 / 정합성 / Devil 반론)로 채점
4. Devil's Advocate가 각 후보에 대해 반론 1개 이상 제시
5. 산출물 작성: `auto-forward/04-solution-matrix.md`, `auto-forward/05-devil-advocate.md`

#### 발산 가드레일

- 후보는 **이미 페르소나의 JTBD와 매칭 가능한 것만**. 매칭 안 되는 후보는 제외 (범위 외 솔루션이 매트릭스를 오염시키지 않도록)
- 후보 간 **유의미한 차이**가 있어야 함. "S1: A를 한다 / S2: A를 잘한다"는 합쳐서 하나로
- 기존 사양을 우선하고 외부 제품 패턴을 후보 비교에 활용한다.
- **General 모드**: 정합성 검증 컬럼을 "범위 정합성" (Gate 1의 문제·페르소나 정합성)으로 대체

### Mode B · Backward (상세화)

1. `gate1/` + `gate1.5/` 전체 파일 적재
2. 채택 솔루션 + V1 범위 안에서 다음을 순차 생성:
   - Epic 정의 → AI 에이전트 사양 (해당 시) → 우선순위 → KPI → QA 리스트
   - Epic 핵심 요구사항 소제목은 `../prd-builder-discovery/references/full-prd-epic-guidelines.md` §4, KPI는 `../shared/references/full-prd-template.md`의 선정·측정 기준을 따른다.
3. **각 산출물 생성 직후** Generator-Evaluator 루프(아래 "산출물 검증 루프") 실행 → Hard Stop 감지기 + Silent Default 감지기 실행. `08-ai-agent-spec.md`는 추가로 완전성 대조(`spec-completeness-review` 첫 작성 모드)와 독립 에이전트 사양 검토 관문을 통과해야 한다
4. 사용자가 직접 요청한 문서의 전달 직전에만 `editorial-reviewer`로 표현·용어를 검토한다. 내부 단계 산출물·저장·공유 예정만으로 호출하지 않는다.
5. 최종 산출물 6개 작성

#### 에이전트 사양(`08-ai-agent-spec.md`) 작성 분기

`08-ai-agent-spec.md`를 생성하기 직전에 `../shared/references/agent-spec-requirements-template.md`를 적재한다. 이어 `context.json`의 `agent_collaboration` 값을 확인하고 책임 경계 문서의 인계 대상만 분기한다.

| 값 | 동작 |
|---|---|
| `"with_developer"` | `references/planner-developer-requirements-boundary.md`를 적재한다. 다른 개발자가 구현하지만 사양에는 개발자가 정할 구현 항목을 만들지 않는다 |
| `"solo"` | 같은 문서를 적재한다. `ai-dlc`가 구현하지만 사양 작성 정책은 동일하다 |
| `null` 또는 필드 없음 | V1 범위에 에이전트 판단 로직이 없으면 그대로 진행한다. 있는데도 값이 비어 있으면 `"with_developer"`로 간주해 적용하고, 그 사실을 Silent Default로 기록한다 |

**작성 주체와 무관하게 지키는 것**

1. 0~9절 구조를 유지하고 에이전트의 동작·상호작용·권한·실패·기록·평가 요구사항만 적는다.
2. 식별자·필드·자료형·API·payload·호출·저장·배포 방식처럼 개발자가 정할 내용은 항목을 만들거나 `[개발 위임]`으로 남기지 않고 삭제한다. 필요한 업무 결과만 요구사항으로 적는다. 이 내용의 문서화 자체는 필수이며 PRD 계층이 아니라 AI-DLC 산출물(또는 개발자 산출물)에서 한다(2026-09-24 사용자 결정).
3. `엣지`, `중앙`, `그래프 질의`, `인터록` 같은 도메인 표준 용어와 공통 계층에서 확정된 도구 이름·사용 범위는 유지한다.
4. 등장 주체에는 에이전트와 실제로 요청·회신·승인·집행·전달을 주고받는 주체만 적는다.
5. 에이전트가 둘 이상이면 판단 소유권, 상호작용 흐름, 공통 업무 사건, 상황 종합 정책, 판단 충돌 처리, 공통 실행 권한, 사람 개입, 공통 업무 상태, 판정과 현장 집행 분리를 시스템 공통 요구사항으로 적는다.
6. 안전·법규 관련 수치는 근거를 찾아 확정하고 재검토 대상으로 표시한다. 근거를 못 찾은 업무 기준만 미결로 남긴다.
7. **작성 순서는 4묶음 공동 설계다(2026-09-26 반영).** ① 주체와 판단 분리(0~2절·5-1·5-9) ② 도구와 권한(3절·5-6) ③ 흐름·상태·실패 처리(4절·5-2·5-7·5-8·6.3) ④ 금지·기록·평가·미결(6.2·6.4·6.5·7~9절) 순으로 묶음마다 초안을 내고 사용자와 합의한다. 사양 안의 상태 표(5-8)를 정본으로 삼고 다른 절은 그 표를 가리킨다.
8. **저자 정합 자가 점검(2026-09-26 반영).** 마지막 묶음 뒤와 검토 지적을 반영할 때마다, 새로 넣거나 바꾼 규칙이 6개 표(3.3 도구, 5-2 전달 방향, 5-6 권한, 5-8 상태·전이, 6.4 기록 실패 처리, 6.5 평가 상황)에 같은 문구로 전파됐는지 대조한 뒤 독립 검토에 넘긴다. 이유: 2026-09-25~26 검토 20차에서 새 차단 지적의 대부분이 새 규칙이 인접 표에 전파되지 않아 생겼다.

#### 에이전트 사양 완전성 대조 (독립 검토보다 먼저)

`08-ai-agent-spec.md`를 쓴 직후, 간결성 독립 검토보다 먼저 `spec-completeness-review` 스킬의 **첫 작성 모드**를 실행한다(`prd-flow/spec-completeness-review/SKILL.md`). 원문은 이 시점에 실제로 있고 사용자가 확정한 파일이다. `gate1/`과 `gate1.5/06-solution-scope.md`(사용자가 Gate 1·1.5에서 확정한 문제와 V1 범위), `auto-backward/07-epics.md`(Epic 정본과 완료 조건), 사양이 인용하는 도메인 규범이다. `auto-backward/12-decision-log.md`의 자동 기본값(`SD-`)은 Gate 2에서 사용자가 검토하기 전까지 확정값이 아니므로 원문으로 쓰지 않는다. 사양이 그 기본값을 따랐다면 추적표 밖에서 H7이나 Silent Default로 보고한다. Full PRD는 Gate 2를 통과한 뒤에 만들어지므로 여기서는 원문이 아니다. Full PRD가 만들어지면 `prd-builder-discovery`의 Gate 2 후속 단계가 `full-prd.md`를 원문에 더해 한 번 더 대조한다. 절차는 3단계다.

1. 원문을 한 행에 "누가, 어떤 조건에서, 무엇을 한다 또는 하지 않는다" 하나씩 쪼개 추적표를 만든다. 사양이 담지 않는 것은 제외 목록에 이유와 함께 둔다.
2. 사양을 불변 사본으로 얼리고, 작성 맥락을 받지 않은 검토자가 추적표의 각 행이 사양에 뜻 그대로 있는지 판정한다. 모순은 구체적인 입력 상황으로 증명된 것만 센다.
3. `PASS`하면 아래 간결성 독립 검토로 넘어간다. 간결성 검토 반영이 끝나면 완전성 대조를 한 번 더 실행한다.

빠진 요구사항을 채우려면 새 업무 규칙을 정해야 하는 경우가 있다. 그때는 자동으로 채우지 않고 H7로 사용자에게 올린다. 완전성 대조가 `PASS`하기 전에는 간결성 검토를 시작하지 않는다.

#### 에이전트 사양 독립 검토

완전성 대조가 `PASS`한 직후 작성자와 분리된 검토 에이전트에 `../shared/references/agent-spec-requirements-template.md`와 `08-ai-agent-spec.md`만 전달한다. 대화, decision log, 상태 문서, git 이력은 전달하지 않는다.

검토 에이전트는 파일을 고치지 않고 `PASS` 또는 `FAIL`을 반환한다. 지적마다 대상 절·원문 인용·위반 정책·`삭제|축약|요구사항 전환|명확화` 조치를 적는다. 차단 지적이 하나라도 있으면 `FAIL`이다. 지적을 반영해 `PASS`까지 재검토하며 상한은 20회다(수렴 기준은 `../shared/references/agent-spec-requirements-template.md` §5). 검토자에게는 직전 라운드 지적 목록을 함께 전달해 해소 여부부터 판정하게 한다. 내용 결정·안전 기준·권한 변경이 남으면 H7로 사용자에게 올린 뒤 반영한다. 3라운드 연속 새 차단 지적이 줄지 않으면 멈추고 사용자에게 범위 조정을 묻는다. 사용자가 요청하면 다른 모델 계열의 적대적 리뷰(예: Gemini, `~/bin/gemini-adversarial-review`)를 같은 파일·같은 기준으로 병행하고 두 결과를 합쳐 반영한다. 병행 시 두 검토가 끝나기 전에는 파일을 고치지 않는다. `PASS` 전에는 다음 산출물로 진행하지 않되, 상한 도달 시의 종료 기준은 템플릿 §5 6항을 따른다.

#### 산출물 검증 루프 (각 산출물 생성 직후)

산출물을 "생성 완료"로 선언하고 다음 산출물로 넘어가는 것을 금지한다. 생성 직후 가드레일과 1:1 대조한 결과를 **문제 목록으로 먼저 산출**(decision-log 또는 검증 로그에 텍스트로 기록)한 뒤 다음 단계로 넘어간다.

**Step 1 — 문제 목록 산출 (필수)**

상세화 가드레일 + Gate 1.5 V1 범위에 대조하고, 걸리는 항목을 아래 형식으로 나열한다. 없으면 "가드레일 대조: 이상 없음"을 명시한다. 이 결과는 Macro Gate 2 리포트의 근거로 누적된다.

```
[위치] [산출물 파일 / 항목]
[심각] [🔴 Hard Stop 후보 / 🟡 보완]
[원문] "문제가 있는 산출물 원문"
[문제] 어떤 가드레일·범위 기준에 미달하는지
```

**Step 2~4** — 🔴은 해당 Hard Stop 트리거(H1~H7)로 격상해 `prd-builder-discovery`에 사용자 호출 요청. 🟡은 자동 수정 후 수정 구간만 재대조. 통과 시 다음 산출물로 진행. 임의로 V1 범위 외를 만들지 않는다(시도 시 H5).

#### 상세화 가드레일

- V1 범위 외 기능은 생성하지 않음 (생성 시도 발생 시 → Hard Stop H5 트리거)
- **Epic 정의(`07-epics.md`)는 완료 결과 단위로 작성한다**: 각 Epic을 `EP-{n}` ID로 정의하고 `prd-builder-discovery/references/full-prd-epic-guidelines.md`의 분리 기준과 작성 구조를 따른다. P0/P1/P2 우선순위로 그룹핑하지 않고 Epic 본문에도 우선순위를 반복하지 않는다.
- **계산 수식은 Epic에 넣지 않는다**: 임계치·점수·차트 정책의 수식은 프로토타입 디스크립션에서 정의한다. Epic에는 그 수식이 보장할 사용자·운영 결과만 적는다.
- 우선순위 P0/P1/P2는 페르소나와 KPI 영향도를 근거로 정한다. `09-priorities.md`는 Epic 본문을 반복하지 않고 `EP-` ID와 분류 근거만 적는다.
- QA 케이스는 메인 페르소나의 JTBD 시나리오 기반
- **외부 리서치 (필수)**: 임계치·KPI·AI 모델 결정 시 외부 리서치 프로토콜로 업계 벤치마크·최신 모델을 검색해 근거를 병기한다. 리서치 기반 값은 Silent Default가 아닌 '리서치 기반 결정'으로 분류하고 출처를 decision-log에 남긴다

### Mode C · Rework (항목 재작업)

1. 재작업 대상 파일 + 관련 컨텍스트(다른 산출물 파일들) 적재
2. 사용자에게 **정확히 3개 질문** 제시:

```markdown
{재작업 대상} 재작업. 3개 질문에 답해줘.

Q1. 현재 {대상}의 어떤 점이 문제인가?
  A) {페르소나가 발견한 이슈 후보 1}
  B) {페르소나가 발견한 이슈 후보 2}
  C) {페르소나가 발견한 이슈 후보 3}
  D) 기타 (직접 입력)

Q2. 수정 방향은?
  A) {방향 1}
  B) {방향 2}
  C) {방향 3}
  D) 기타 (직접 입력)

Q3. 수정 시 받아들일 수 있는 트레이드오프는?
  (예: '스프린트 1주 연장 가능', '디자이너 추가 투입 불가', '특정 페르소나의 만족도 일부 양보 가능')
```

3. 응답 기반으로 대상 파일 재생성
4. 의존성 있는 다른 파일도 영향 검사 → 영향 있으면 함께 갱신
5. 4개 이상 질문 필요 판단 시 → Hard Stop으로 격상

#### 의존성 매트릭스

| 재작업 대상 | 함께 갱신 가능 파일 |
|---|---|
| `07-epics.md` | `09-priorities.md`, `11-qa-list.md` |
| `09-priorities.md` | `11-qa-list.md` (Task 우선순위) |
| `10-kpi.md` | `09-priorities.md` (P0 결정에 영향 시) |
| `08-ai-agent-spec.md` | `07-epics.md`, `11-qa-list.md` |
| `11-qa-list.md` | (단독) |

## Hard Stop 트리거 7종 (의사코드)

```
function check_hard_stop(decision_event):
    # H1. 프로젝트 사양 충돌
    if conflicts_with_approved_spec(decision_event):
        return STOP(reason="확정 사양과 충돌", detail=conflict_summary)

    # H2. 트레이드오프 발견 (페르소나 의견 갈림)
    persona_votes = collect_votes(decision_event, personas)
    if vote_split_ratio(persona_votes) >= 0.4:  # 5명 중 2명 이상 다른 의견
        return STOP(reason="페르소나 의견 분기",
                    detail=vote_breakdown)

    # H3. Silent Default 누적 임계 (기본 3)
    if decision_log.silent_default_count >= SILENT_DEFAULT_THRESHOLD:
        return STOP(reason="명시되지 않은 결정 누적",
                    detail=silent_default_list)

    # H4. Devil's Advocate critical 반론
    devil_opinion = paranoid_reviewer.evaluate(decision_event)
    if devil_opinion.severity == "critical":
        return STOP(reason="Devil's Advocate critical 반론",
                    detail=devil_opinion.argument)

    # H5. 범위 이탈
    if not solution_scope.contains(decision_event.target):
        return STOP(reason="Gate 1.5에서 합의한 V1 범위 이탈",
                    detail=out_of_scope_target)

    # H6. Design Lint (Phase 2에서 prd-to-wireframe이 호출 시)
    if mode == "wireframe_review" and project_design.detect_violation(decision_event):
        return STOP(reason="프로젝트 디자인 시스템 위반",
                    detail=design_violations)

    # H7. 에이전트 인계 불가 (협업 모드 + 에이전트 사양 작성 시에만)
    if target == "08-ai-agent-spec":
        if spec.has_unresolved_business_rules():   # 업무 규칙이 비어 있음
            return STOP(reason="개발자가 업무 규칙을 추정해야 하는 항목이 남음",
                        detail=unresolved_item_list)
        if spec.acceptance_needs_code_reading():   # 수용 기준이 구현 용어로 쓰임
            return STOP(reason="코드를 읽지 않으면 결과를 판정할 수 없음",
                        detail=untestable_criteria_list)
        if spec.has_untraceable_threshold():       # 임계값·분류 기준의 출처 없음
            return STOP(reason="판단 기준의 출처와 적용 조건을 추적할 수 없음",
                        detail=untraceable_threshold_list)
        if spec.has_developer_decision_details():  # 식별자·필드·API·payload·저장·호출 방식
            return STOP(reason="개발자가 정할 구현 상세가 에이전트 사양에 남음",
                        detail=developer_detail_list)
        if spec.independent_review != "PASS":
            return STOP(reason="에이전트 사양 독립 검토가 통과하지 않음",
                        detail=review_findings)

    return CONTINUE
```

### H7 (에이전트 인계 불가)의 적용 범위

- `08-ai-agent-spec.md`를 작성할 때 검사한다. `agent_collaboration`이 `"with_developer"`든 `"solo"`든 발동한다(2026-08-27 변경). `null`이거나 다른 산출물에는 발동하지 않는다
- 네 내용 조건과 독립 검토 관문은 `references/planner-developer-requirements-boundary.md` §5와 `../shared/references/agent-spec-requirements-template.md` §5의 완료 조건을 따른다. 하나라도 걸리면 에이전트 사양을 완료로 선언하지 않는다
- 보고 시 **어떤 항목이 왜 비었고 누가 답해야 하는지**를 함께 전달한다. 사용자가 개발자·도메인 책임자에게 그대로 물을 수 있어야 한다
- 판정이 애매하면 발동시킨다. 미결 항목을 놓치면 개발자가 업무 규칙을 추정하게 되고, 그 오류는 구현이 끝난 뒤에야 드러난다

### H6 (Design Lint)의 적용 범위

- `prd-builder-auto` 자체는 와이어프레임을 생성하지 않지만, `prd-to-wireframe`이 본 스킬을 호출해 와이어프레임 검토를 의뢰할 수 있음
- 검토 의뢰 시 mode를 `wireframe_review`로 전달받고, `프로젝트`의 HARD CONSTRAINTS 위반을 검사
- 위반 발견 시 H6 발동 → 사용자에게 의도된 위반인지 확인 (`prd-to-wireframe` 무한 재생성 방지)

### Hard Stop 발동 시 동작

1. Auto Phase 즉시 중단
2. `decision_log`에 발동 이유 + 시점 기록
3. `prd-builder-discovery`에 다음 형식으로 보고:

```markdown
⚡ Hard Stop 발동

Trigger: H{번호} - {이유}
Detail: {상세}
현재 작업: {모드 / 진행 중 산출물}
권고 조치:
  - {조치 1} (예: Gate 1.5로 복귀)
  - {조치 2} (예: 특정 결정만 인터랙티브 분리)
```

4. 사용자 응답을 받기 전까지 후속 산출물 생성 중단

## Silent Default 감지기 (의사코드)

```
function detect_silent_default(decision_event):
    # 입력 파일에 명시된 값인지 확인
    explicit_sources = [
        gate1.problem,
        gate1.value_hypothesis,
        gate1.personas,
        gate1_5.solution_scope,
        user_explicit_input,      # rework 모드의 사용자 답변
        research_backed_values    # 외부 리서치 프로토콜로 채운 값 (출처가 decision-log에 기록된 경우)
    ]
    # 주의: gate1.* 값은 SD가 아니지만, 근거 출처가 비어 있는 사실 주장은
    # unverified_user_claim(UC)으로 별도 집계한다 — 아래 '미검증 사용자 주장의 처리'

    for value in decision_event.derived_values:
        if not any(source.contains_explicit(value) for source in explicit_sources):
            # Silent Default 발생
            silent_default_log.append({
                "timestamp": now(),
                "decision_path": decision_event.path,
                "value": value,
                "derivation_basis": decision_event.reasoning,
                "alternatives_considered": decision_event.alternatives
            })

            if silent_default_log.count >= SILENT_DEFAULT_THRESHOLD:
                trigger_hard_stop("H3")

    return silent_default_log
```

**개발자가 정할 구현 상세의 처리**: 식별자·필드·자료형·API·payload·저장·호출·배포 방식은 결정 사건이나 Silent Default로 만들지 않는다. 에이전트 사양에서 삭제하고 필요한 업무 결과만 요구사항으로 남긴다. 업무 규칙 자체가 비어 있으면 기술 결정으로 넘기지 않고 H7로 처리한다.

**리서치 기반 값의 처리 (외부 리서치 프로토콜 연계)**: 외부 리서치로 채운 값(임계치·KPI·경쟁 패턴 등)은 출처가 decision-log에 기록되어 있으면 `research_backed_values`로 간주해 Silent Default 카운트에서 제외한다. 출처 없이 채운 값만 SD로 집계한다. 이로써 '리서치 필수'가 H3(SD 누적) Hard Stop을 과도하게 유발하는 것을 방지한다. 단 리서치 출처 자체는 decision-log와 Macro Gate 2 리포트의 '외부 리서치' 섹션에 반드시 노출한다.

**미검증 사용자 주장의 처리 (unverified_user_claim)**: gate1.*에 기록된 사용자 확정값은 `explicit_sources`로 인정되어 Silent Default가 아니다. 그러나 그중 근거 출처(정량 데이터·정성 근거·외부 리서치·`data-scientist` evidence-pack)가 하나도 연결되지 않은 **사실 주장** — 예: "고객 대부분이 이걸 불편해한다", "이 작업에 하루 2시간씩 쓴다" — 은 별도 카운터 `unverified_user_claim`(UC)으로 집계한다. UC는 H3(Silent Default 누적)와 무관하며 Hard Stop을 발동시키지 않는다. 대신 decision-log에 UC-{n}으로 기록하고 Macro Gate 2 리포트의 '미검증 전제' 절에 전부 노출한다. Discovery가 근거를 물었고 사용자가 "없음"으로 답한 경우도 UC로 집계한다(근거 상태: 없음 확인). 집계 대상은 사실 주장에 한정한다 — 방향 선택·범위 결정 같은 판단은 근거 없이도 사용자 고유 권한이므로 UC가 아니다. "없음" 응답 후 외부 리서치로 보강한 주장은 UC로 유지하되 근거 상태를 '간접 근거(리서치)'(뒷받침 결과 있음)와 '없음 확인·리서치 무결과'로 구분해 기록한다 — 업계 일반 근거는 자사 고객 근거를 대체하지 못한다.

### 기록 형식 (`12-decision-log.md`)

```markdown
# Decision Log

## Silent Defaults

### SD-001 · 음성 알림 길이 30초
- 시점: {timestamp}
- 결정 위치: features.md / 음성 알림 설정
- 추정 근거: 일반적인 산업 알림 음성 평균 (15~45초) 중간값
- 검토된 대안: 15초 / 30초 / 60초
- 영향 받는 후속 결정: 우선순위 P0의 응답 시간 KPI

### SD-002 · ...
```

### 임계값 (`SILENT_DEFAULT_THRESHOLD`)

기본값 **3**. `prd-builder-discovery` 호출 시 변경 가능.

- 낮추면(예: 2): 더 자주 Hard Stop, 더 적은 자동 진행, 사용자 부담 증가
- 높이면(예: 5): 더 적게 Hard Stop, 더 많은 자동 진행, Macro Gate 2에서 검토 부담 증가

## 페르소나 합의 점수 (Macro Gate 2 리포트용)

각 결정에 대해 페르소나들의 합의 정도를 기록.

```
function compute_consensus(decision_event):
    votes = collect_votes(decision_event, active_personas)
    agreement_ratio = max(votes) / total(votes)

    if agreement_ratio >= 0.8:
        return "강한 합의"
    elif agreement_ratio >= 0.6:
        return "약한 합의"  # Macro Gate 2 리포트에서 검토 권고 표시
    else:
        return "의견 갈림"  # 이 시점에 이미 H2로 Hard Stop 처리됨
```

Macro Gate 2 리포트의 "페르소나 합의 점수" 섹션에 집계.

## 횡단 검증 호출

| 시점 | 호출 스킬 | 적용 조건 |
|---|---|---|
| 직접 요청 조건을 충족한 문서의 전달 직전 | `editorial-reviewer` (가독성·용어 일관성) | 조건 충족 시 |
| `08-ai-agent-spec.md` 작성 직후 | 작성자와 분리된 검토 에이전트 (0~9절·요구사항 중심 정책) | ✅ |
| Forward 솔루션 발산 시 | 외부 리서치 (WebSearch) — 경쟁·대안 제품 패턴 | ✅ |
| Backward 임계치·KPI·AI 모델 결정 시 | 외부 리서치 (WebSearch) — 업계 벤치마크·최신 모델 | ✅ |
| 화면 검토 | design-system-builder | 프로젝트 디자인 규칙 위반 시 |

외부 리서치는 `prd-builder-discovery`의 **외부 리서치 프로토콜**을 따른다 (검색량 상한·원문 적재 금지·내부 SoT 우선·출처 병기·SD 제외). General 모드는 내부 SoT가 없으므로 리서치 값을 단정하지 않고 핵심 수치·주장을 출처 원문과 대조한다. 이 사실 확인만으로 `editorial-reviewer`를 호출하지 않는다.

General 모드는 도메인 지식 검증을 생략하나, 페르소나·Devil's Advocate는 동일하게 동작한다. editorial-reviewer는 공통 호출 정책의 직접 요청 조건에만 따른다.

`editorial-reviewer`가 critical 코멘트를 반환하면 자동 반영 후 decision-log에 기록.

## 사용자 대면 제시용 산출 규칙 (솔루션 매트릭스)

`prd-builder-discovery`가 솔루션 매트릭스를 사용자에게 제시(Gate 1.5)할 때 코드·압축 라벨이 새어 나가지 않도록, 본 스킬이 매트릭스를 산출하는 시점에 다음을 보장한다.

- **각 후보에 평이한 설명 필수**: 모든 솔루션 후보는 코드(S1 등)·명사구가 아니라 "이 후보가 실제로 무엇을 하는지, 무엇을 얻고 무엇을 잃는지"를 개발 배경 없는 PM이 이해할 완결문 `summary`로 반드시 포함한다. name/코드만 산출하지 않는다.
- **제시 자족성 신호**: 매트릭스 산출 시 `prd-builder-discovery`가 사용자에게 그대로 노출할 수 있는 '한 줄 평이 설명' 컬럼을 함께 제공한다. 이는 `prd-builder-discovery`의 '사용자 대면 커뮤니케이션 규칙'과 1:1 정합한다.
- **기술 용어 풀이**: 후보 설명에 등장하는 개발 용어(엣지 디바이스·인입 스키마·임계치 등)는 최초 1회 역할을 풀어 쓴다.

## 산출물 작성 규칙

기존 `prd-builder` 가드레일을 동일하게 적용.

- 화살표(→) 금지
- 변수명·코드 표기 금지
- 디자인 심미성·개발 구현 디테일 배제
- Epic 작성 고도(Altitude): high-level "왜·무엇"과 정책(Policy)·흐름(Flow)까지만. 버튼·레이블 텍스트, 필드·항목 구성 목록, 마이크로 인터랙션, 상태별 UI 표현 방식, 빈 상태·오류 문구, **계산 수식·임계치·파라미터 값·컴포넌트 동작 정책**은 PRD에 담지 않고 프로토타입/디스크립션(wireframe-description) 단계에서 작성
- 개조식 우선
- **계산 수식은 PRD(auto-backward 산출물 포함)에 작성하지 않는다**: 임계치·점수·차트 정책 등 모든 수식의 SoT는 프로토타입 디스크립션이다. PRD Epic에는 "임계 초과 시 경보" 수준의 high-level 서술만 둔다. 수식 앵커(`F-{n}`/`F-{n}.p{m}`)는 디스크립션에서 부여·관리하며(`prd-sync` 규약), PRD는 수식 앵커를 보유하지 않는다. 단 임계치·파라미터의 **근거가 된 리서치 출처는 decision-log에 계속 기록**한다(값 자체는 디스크립션으로 전달).
- UI 텍스트는 A/B/C 3요소·어조 규칙

각 산출물은 마크다운으로 `working_dir/auto-{forward|backward}/` 아래에 저장. **Notion 직접 쓰기 금지** — Notion 업로드는 `prd-builder-discovery`가 게이트 통과 시 `notion-organizer`로 위임.

## 단독 호출 시 동작

`prd-builder-discovery` 없이 단독 호출되면:

1. 사용자에게 모드(`forward`/`backward`/`rework`)와 작업 디렉토리 확인
2. 작업 디렉토리에 필요 입력 파일이 존재하는지 검증
3. 누락 파일이 있으면 단독 호출 거부 → `prd-builder-discovery` 권장

단독 호출은 기존 PRD의 특정 섹션만 자동 재생성하는 용도로 제한. Notion 업로드 없이 로컬 파일 수정만 수행.

## 호출 종료 시 보고

작업 종료 시 `prd-builder-discovery`에 다음 형식으로 보고.

```markdown
prd-builder-auto 종료
  mode: {모드}
  status: completed | hard_stop | error
  outputs: [생성 파일 목록]
  hard_stop_events: [발동 트리거 목록]
  silent_default_count: {숫자}
  research_count: {숫자}        # 외부 리서치 수행 건수 (Gate 2 리포트 '외부 리서치' 섹션 노출용)
  consensus_summary:
    strong: N
    weak: N
    split: N
  agent_spec_review: pass | not_applicable
```

`prd-builder-discovery`는 이 보고를 Macro Gate 2 리포트 생성에 활용.
