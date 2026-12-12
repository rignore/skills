---
name: bizplan-builder
description: B2B SaaS, AI 에이전트, 산업용 IoT(IIoT) 신사업 사업계획서를 Notion에 단계별 대화형으로 작성하고 검증하는 스킬. 한 번에 완성하지 않고 4개 Phase(시장·문제 정의 → 기술·규제 검증 → 비즈니스 모델·단위 경제성 → 해자·통합 스토리텔링)로 분할하여, 각 Phase마다 글로벌 탑티어 VC 심사역과 컨설팅 펌 수준의 7개 전문가 페르소나(CEO, Top-tier VC, CFO, GTM Strategy Lead, B2B Enterprise Sales, Staff Engineer/CTO, Legal & Compliance)가 킬러 질문(Killer Questions)과 정량 가드레일로 가설을 스트레스 테스트한다. LTV:CAC, CAC Payback, Rule of 40, NRR 등 단위 경제성 벤치마크를 자동 검증하고, MECE·Minto Pyramid·확증 편향 방지 등 컨설팅 사고 체계를 적용한다. 사용자가 "사업계획서 작성", "사업계획서 검토", "BP 만들어", "비즈니스 플랜", "투자 제안서", "피치덱 검토", "신사업 검증", "VC 관점 리뷰", "단위 경제성 검토", "사업 모델 검증", "Lean Canvas", "Pitch Deck", "신규 사업 기획", "사업 타당성", "투자자 검토" 같은 키워드를 언급하거나 신사업/제품 라인의 정식 사업계획서를 작성·검토하려는 의도를 보일 때 반드시 이 스킬을 사용한다. 방향이 하나로 정해지지 않았거나(후보가 둘 이상이거나 아직 없거나) 검증 중 Kill Switch가 반복 발동하면, 검증 프레임을 적용하기 전에 생성 모드로 전환해 진입 가설을 벌리고 첫 90일 시장 진입 계획까지 만든 뒤 하나를 골라 검증에 들어간다 — 방향이 없는 상태에 검증 프레임을 걸면 신생 사업은 정의상 모든 관문에서 근거가 부족해 후보가 전부 탈락하기 때문이다. 단순 PRD나 기능 단위 기획은 prd-builder를 사용하고, 아직 무엇을 할지 전혀 정해지지 않아 탐색 공간 자체를 선언해야 하는 단계는 opportunity-scout를 사용하며, 이 스킬은 사업·수익 모델 단위의 생성과 검증에 한정한다.
---

# Business Plan Builder

B2B SaaS / AI 에이전트 / IIoT 신사업 사업계획서를 Notion에 단계별로 작성·검증하는 스킬. 한 번에 끝내지 않고, 4개 Phase로 나누어 글로벌 탑티어 VC와 컨설팅 펌 수준의 다중 전문가 페르소나가 가설을 스트레스 테스트한다.

## 작성 단계 글쓰기 규칙 (2026-11-05)

사람이 읽고 판단하거나 실행할 문서를 쓸 때는 `editorial-reviewer` 스킬 폴더의 `references/writing-stage-rules.md`를 먼저 읽고 쓰는 동안 적용한다. 항목 나열, 코드 표기, 문장 습관, 기계 검사 후보 처리, 사실 대조 기준이 그 파일에 있다. 그 스킬이 없으면 이 절은 건너뛴다. 이 절의 고정 양식과 부딪치면 이 스킬의 양식을 따른다. 이 절차는 작성자의 자체 점검이며 정식 가독성 검토 호출이 아니다.

## 핵심 원칙

0. **생성이 검증에 선행한다**: 이 스킬은 검증 도구이며, 검증 프레임은 **방향이 하나로 정해진 사업**에만 적용한다. 방향 후보가 둘 이상이거나 아직 없는 상태에 Kill Switch를 걸면 신생 사업은 정의상 모든 관문에서 근거가 부족하므로 **후보가 전부 탈락하고 사용자에게 남는 것이 "다 안 된다"뿐이다.** 이 경우 Phase 1로 들어가기 전에 `references/hypothesis-generation.md`의 생성 절차를 먼저 수행한다. 판정이 애매하면 "방향을 하나로 좁혀 검증할 단계인지, 후보를 벌려야 할 단계인지"를 사용자에게 한 문장으로 묻는다. 묻지 않고 검증 모드로 들어가는 것이 이 스킬의 기본 실패 양식이다.
1. **단계별 대화형**: 각 Phase 완료 시 반드시 사용자 컨펌을 받고 다음 Phase로 진행. 한 번에 전체 사업계획서를 작성하지 않는다.
2. **Kill Switch 강제**: 각 Phase에 통과 조건이 있고, 미통과 시 다음 Phase 진입을 차단하고 재기획을 요구한다. **재기획은 같은 안을 다듬는 것이 아니다.** 발동한 Kill Switch 항목을 설계 제약으로 뒤집어 다른 구조를 만든다. 변환표는 `references/hypothesis-generation.md` 2절.
3. **페르소나 교차 검증**: 단일 부서 시각의 맹점을 차단하기 위해, 각 Phase에 적합한 페르소나 2명이 킬러 질문으로 공격적 피드백 제공.
4. **정량 가드레일 자동 적용**: 단위 경제성 지표를 자동 계산하고 벤치마크 미달 시 경고. 상세는 `references/unit-economics-benchmarks.md`.
5. **반증 가능한 가설 강제**: 검증 불가능한 모호한 서술은 반려. 상세는 `references/writing-guardrails.md`.

## 작성 가드레일 (모든 Phase 공통)

모든 산출물은 다음 규칙을 따른다. 상세는 `references/writing-guardrails.md`.

- **Answer First (Minto Pyramid)**: 결론 → 근거 → 데이터 순서
- **MECE 원칙**: 시장·수익·고객 분류 시 교집합·누락 금지
- **개조식 우선**: C-level 임원 검토용 구조
- **수치 기반 서술**: 정성적 수사 금지, 모든 주장은 수치·기간·대상으로 치환
- **반증 가능성**: 측정 가능한 형태의 가설만 허용
- **레드팀 사고**: 최악의 시나리오에서도 버틸 수 있는지 스트레스 테스트
- **한국어 우선, 고유명사 보존**: LTV, CAC, MECE 등 원문 유지

## 관련 원문 찾기 (BM25 검색)

과거 사업계획서에서 가설·지표·실험 근거를 찾을 때 과제별로 검색한다. 수치의 연도·단위·모집단과 출처를 원문에서 확인한다. 작성 지침은 `--root` 대신 `--source biz`로 별도 검색한다.

`SKILLS_ROOT`가 없으면 이 파일의 실제 위치에서 저장소 루트를 찾는다 (`..`).

```sh
python3 -B "$SKILLS_ROOT/bin/skill_search.py" --root "<해당 과제나 기능의 자료 폴더>" "<검색어>"
```

검색은 한 폴더씩 실행한다. 결과의 파일과 줄 범위를 열어 문맥을 확인한다. 검색 실패·미일치 시 직접 탐색한다. 필수 자료와 검증 절차는 생략하지 않는다. (`$SKILLS_ROOT/references/skill-search.md`)

## 워크플로우

### 0단계 - 시작 전 확인

사업계획서 작성 요청 시 절대 바로 작성에 들어가지 않는다. `phases/phase0-setup.md`를 읽고 7가지 확인 항목 질문 → **모드 판정** → Notion 뼈대 페이지 생성 → Phase 1 진입 의사 확인.

모드 판정 결과가 생성 모드이면 Notion 뼈대 페이지를 만들지 않고 `references/hypothesis-generation.md`로 이동한다. 생성 모드의 산출물(축별 가설, 교차 조합, 선별 결과, 시장 진입 계획)이 나오고 사용자가 하나를 고른 뒤에 Phase 1로 진입한다.

### Phase 진행

각 Phase 진입 시 해당 `phases/phaseN-*.md` 파일을 읽고 그 안의 핵심 질문·산출물 스펙·Kill Switch를 따른다. 각 Phase 완료 시:

1. 해당 Phase 산출물을 사용자에게 제시
2. `reviewers/routing.md`에 따라 해당 Phase 페르소나 2명 호출
3. 페르소나 리뷰 결과 사용자에게 제시 → 채택할 피드백 선택받기
4. Notion 페이지 해당 섹션 업데이트 + 변경 이력 자동 기록
5. **Kill Switch 검증 (Generator-Evaluator 루프)** — 아래 "Kill Switch 검증 루프" 섹션의 4단계를 그대로 따른다. **"검토 완료 / 통과" 선언만으로 이 단계를 건너뛰는 것을 금지한다.**
6. Phase 3 완료 시 `references/unit-economics-benchmarks.md`의 정량 가드레일 자동 검증

### Kill Switch 검증 루프 (선언적 검토 차단)

Kill Switch 평가가 "통과" 선언으로 건너뛰어지는 것을 막기 위해, 산출물과 체크리스트를 실제로 1:1 대조한 결과를 **문제 목록 텍스트로 먼저 출력**한다.

**Step 1 — 문제 목록 출력 (필수, 생략 금지)**

해당 Phase의 Kill Switch 체크리스트 각 항목을 산출물과 1:1 대조한다. 문제 구간을 아래 형식으로 나열한다. 문제가 없으면 "Kill Switch 항목별 대조 결과: 이상 없음"을 항목 단위로 명시한다. 이 Step을 건너뛰고 "검증 완료"를 선언하지 않는다.

```
[위치] [섹션 / Kill Switch 항목명]
[심각] [🔴 차단 / 🟡 보완]
[원문] "문제가 있는 산출물 원문"
[문제] 어떤 Kill Switch 기준에 어떻게 미달하는지 (구체적으로)
```

**Step 2 — 수정**

🔴 차단 항목은 즉시 수정한다. 🟡 보완 항목은 자동 반영한다.

**Step 3 — 재검증**

수정한 구간만 Kill Switch 기준에 다시 대조한다. 🔴 차단이 잔존하면 재기획을 요구하고 사용자를 호출한다.

**Step 4 — 판정**

재검증 통과 시 다음 Phase 진입. 🔴 차단 미해소 시 다음 Phase 진입을 차단하고 재기획 요구.

| 심각도 | 기준 | 처리 |
|------|------|------|
| 🔴 차단 | 반증 불가능한 가설, MECE 위배, 정량 가드레일 미달, 핵심 누락 | 즉시 수정 + 재검증. 미해소 시 다음 Phase 차단 + 사용자 호출 |
| 🟡 보완 | 표현·구조·일관성 등 품질 이슈 | 자동 반영 후 진행. 사용자 호출 불필요 |

### Phase 목록

| Phase | 파일 | 핵심 산출물 | 페르소나 |
|---|---|---|---|
| 0 | `phases/phase0-setup.md` | 모드 판정, Notion 뼈대 페이지 | - |
| G (생성 모드에서만) | `references/hypothesis-generation.md` | 축별 가설 목록, 교차 조합, 선별 결과, 첫 90일 시장 진입 계획 | 생성 후 적대 검증 |
| 1 | `phases/phase1-market-problem.md` | 문제 정의, TAM/SAM/SOM, ICP | CEO, GTM Lead |
| 2 | `phases/phase2-architecture-compliance.md` | 아키텍처, 규제 매트릭스, 데이터 거버넌스 | Staff Engineer, Legal |
| 3 | `phases/phase3-business-model-economics.md` | 단위 경제성, 가격 정책, 재무 프로젝션 | B2B Sales, CFO |
| 4 | `phases/phase4-moat-synthesis.md` | 해자 정의, 경쟁 포지셔닝, 통합 내러티브 | Top-tier VC, CEO |

## 페르소나 시스템

각 Phase에 적합한 페르소나만 선택적으로 호출. 라우팅 표는 `reviewers/routing.md`. 페르소나 정의 파일:

- `reviewers/ceo-founder.md` — 시장 생존성, 피벗 가능성, 장기 비전
- `reviewers/vc-partner.md` — 방어 가능한 해자, 자본 효율성, 10배 ROI
- `reviewers/cfo.md` — 단위 경제성, Burn Rate, 런웨이
- `reviewers/gtm-lead.md` — 정밀 ICP, 다크 퍼널, 가치 제안 5기둥
- `reviewers/b2b-sales.md` — PLG/SLG 정합성, ACV, 세일즈 트리거
- `reviewers/staff-engineer.md` — 멀티 테넌시, 제로 트러스트, AI 환각 제어
- `reviewers/legal-compliance.md` — EU AI Act, GDPR, IP 귀속, Audit Trail
- `reviewers/ml-research-lead.md` — 멀티모달 퓨전, 데이터 네트워크 효과, AI Safety, MLOps (AI 해자 주장 시 보강 호출)
- `reviewers/ot-safety-sme.md` — 기능 안전(SIL), ISA/IEC 62443, 산업 안전 관련 법령, 폐쇄 루프 자율 제어 (산업용 IoT/OT 자율 제어 시 보강 호출)
- `reviewers/hardware-supply-chain.md` — HW BOM, ODM 위탁, HaaS 캐시플로우, 인증·물류 (자체 HW/HaaS 모델 시 보강 호출)

페르소나 출력 형식 (모든 페르소나 공통):

```
[페르소나명]
🟢 강점: ...
🟡 보완 제안: ...
🔴 차단 이슈: ... (Kill Switch 발동 시)
❓ 킬러 질문: ... (사용자가 추가 답변해야 할 사항)
```

## 인지 편향 탐지

모든 Phase에서 자동 적용되는 편향 감지 로직. 상세는 `references/cognitive-biases.md`.

- 확증 편향 (Cherry-picking 감지)
- 자동화 편향 (AI 산출물 맹신 차단)
- MECE 위배 (텍사스 명사수 오류)
- 검증 불가능한 서술 반려
- 하향식 시장 추정 → 상향식 보강 요구
- **가용성 편향에 의한 범위 축소**: 근거를 찾기 쉬운 형태를 골라 축 전체의 이름으로 삼는 오류. 검토 결과가 시장의 성질이 아니라 자료의 분포를 반영하게 된다. `references/silent-defaults.md` 7절
- **평가 모드 고착**: 방향이 정해지지 않은 상태에 검증 프레임을 적용해 후보를 전부 탈락시키는 오류. 같은 Phase에서 Kill Switch가 두 번 발동하면 프레임을 의심한다. `references/hypothesis-generation.md` 1절

## Notion 작업

Notion MCP를 사용한다. 페이지 구조 표준은 `references/notion-template.md`.

핵심 페이지 구성:
- 상단: 메타 정보 (사업명, 사업 유형, 단계, 작성자, 상태)
- 상단 토글: **One-Page Summary** (Phase 1·3·4 핵심 요약, 투자자 IR용)
- 본문 토글들: Phase 1~4 각 섹션
- 정량 가드레일 검증 결과 (자동 계산표)
- 페르소나 리뷰 로그
- 레드팀 스트레스 테스트 결과
- 변경 이력

Phase 상태 프로퍼티: `작성 중`, `검토 중`, `Kill Switch 발동`, `통과`, `확정`.

## 트리거 키워드

다음 키워드/맥락에서 무조건 트리거:

- "사업계획서 작성/만들어/검토", "BP", "비즈니스 플랜", "사업 계획"
- "투자 제안서", "IR 자료", "피치덱"
- "신사업 검증", "신규 사업 기획", "사업 타당성"
- "VC 관점 리뷰", "투자자 검토"
- "단위 경제성 검토", "Unit Economics"
- "사업 모델 검증", "비즈니스 모델 캔버스"
- "Lean Canvas", "Pitch Deck"
- "CFO 관점", "CEO 관점에서 검토"
- "해자 분석", "Moat 검증"

## 다른 스킬과의 관계

- **사업 단위 vs 제품 단위**: 이 스킬은 신사업·수익 모델 단위. 특정 제품·기능의 PRD는 `prd-builder` 사용.
- **사업계획서 → PRD**: Phase 4 완료 후, 핵심 제품에 대해 `prd-builder`로 상세 PRD 분할 작성.
- **사업계획서 → 티켓**: PRD 작성 후 `prd-to-tickets`로 Epic/Story/Task 분해.

### 권장 워크플로우 체인

```
bizplan-builder (사업계획서 4-Phase 검증)
  ↓
prd-builder (핵심 제품·기능별 PRD)
  ↓
prd-to-wireframe (프로토타입)
  ↓
wireframe-description (개발 명세)
  ↓
prd-to-tickets (Epic/Story/Task 분해)
```

## 실행 시 첫 응답 패턴

사업계획서 작성 요청을 받으면 절대 바로 작성에 들어가지 않는다. 항상 다음 순서:

1. Phase 0 시작 알림 + 4-Phase 워크플로우 개요 제시
2. `phases/phase0-setup.md` 읽고 6가지 확인 항목 질문
3. 모든 답변 수령 후 Notion 뼈대 페이지 생성
4. 생성된 뼈대 페이지 링크 제공 후 Phase 1 진입 의사 확인

**중요**: 사용자가 "한 번에 다 써줘"라고 요청해도 거부한다. 단계별 검증의 본질은 초기 가설 오류가 전체를 오염시키는 것을 방지하는 것이며, 일괄 작성은 이 스킬의 존재 이유와 모순된다.
