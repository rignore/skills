# Status

업데이트: 2026-12-12

## Completed

- 2026-12-12 범용 스킬과 [공통 검색](references/skill-search.md)을 갱신했다. 기획·티켓·검증·발표·사업계획 관련 8개 스킬에서 한 폴더씩 Markdown 근거를 찾는다. 검색 순위와 기존 전수 검증을 분리했다. 배포 대상과 외부 스킬 출처는 [목록](docs/skills.md)에서 확인한다. 검색·기획·디자인·QA 관련 테스트 574개가 통과했고 10개는 실행 조건에 따라 건너뛰었다.

- [x] Full PRD 형식·KPI 3개와 측정 방법·의미 중심 Epic 소제목 정책을 반영하고 활성 1-Pager 경로를 제거했다. [변경 기록](prd-flow/shared/references/revision-log.md)을 따른다. 공통 경로의 승인된 정책만 최신 원격 기준으로 배포한다.

- [x] [`speaker-notes`](speaker-notes/SKILL.md) 발표 노트 스킬 신설(2026-10-18). 완성된 덱에 논리 구조 정리, 장별 디스크립션, 발표자 말투 노트를 섹션 단위로 넣는 절차다. deck-builder와는 문체 계약이 반대라 별도 스킬로 두고 deck-builder에는 안내 한 줄만 넣었다. 발표자 말투는 별도로 관리하는 비공개 팩에 둔다. 공개 안전 점검 통과.
- [x] 사용자 스킬의 공통 관리·조회 경로를 `~/.agents/skills`로 Codex·Claude Code 전역 지침에 명시했다. `collaborative-writing`은 공통 경로에서 이 저장소의 원본으로 연결하고 두 도구의 등록 링크도 공통 경로로 통일했다. 세 경로의 동일 원본 참조와 전역 지침의 기존 내용 보존을 검증했다.
- [x] [`collaborative-writing`](collaborative-writing/SKILL.md) 범용 협업 글쓰기 스킬 작성 및 Codex 등록 완료. 아티클·커리어·기획 및 사업 문서 기준, 부분별 피드백·확정 관리와 용도 전환을 포함한다. 문서 변환·이미지 제작·게시는 별도 작업으로 분리했다. `quick_validate.py`, 참조 링크·UI 메타데이터·등록 경로 검증을 통과했다.
- [x] `ai-hackathon-runner`를 특정 대회에 종속되지 않는 AI 해커톤·프로토타입 대회 실행 프로토콜로 일반화하고 `rignore/skills` 원격 `main`에 배포
- [x] 스킬명·폴더명·등록 링크·README 자기참조를 `ai-hackathon-runner`로 통일
- [x] Context, Problem Definition, Human Judgment, Scaffolding, Verification, Evidence, Taste, Mock Judge, submission safety, handoff 반영
- [x] 트랙/기업별 병렬 탐색과 문제 후보 비교 규약 추가
- [x] 영상 인사이트 기반 목표 역산, interactive context interview, AI Judge + Persona Judge 이중 심사, milestone별 검증 루프 반영
- [x] 대회별 competition profile·team model·judge pack·submission ledger 템플릿 구조 추가
- [x] 공식 규정이 허용하는 팀 규모에 맞춰 workstream·artifact ownership·Integration DRI를 조정하는 운영 모델 추가
- [x] `prd-flow`, `ai-dlc`, `loop-harness` 배제 정책을 phase별 SoT 조합 정책으로 전환
- [x] 특정 대회 preset을 제거하고 실행 시 공식 원문을 competition profile에 주입하도록 변경
- [x] `ai-dlc`, `loop-harness`, `ux-researcher`, `codex-delegate` 경계 및 root README 갱신
- [x] 범용 Spec-driven QA Agent의 P0~P5와 P6 회사 adapter code path 구현
- [x] Desktop web·responsive mobile web Playwright runner와 Android Emulator·APK Appium adapter 구현
- [x] `spec-bundle-v1`, `scenario-v1`, `runbook-v1`, `result-v1`, Android MCP adapter, independent judge 계약과 표준 라이브러리 validator 구현
- [x] 공개 web·Android 샘플로 회사 adapter와 분리된 contract-valid `result-v1` `pass` 검증
- [x] 회사 Done 게이트가 최신 QA 결과의 context·result·receipt SHA-256, validator SHA-256, Notion projection, ticket·AC source binding을 재검증하도록 연결
- [x] Spec-driven QA Agent 전체 변경을 `rignore/skills` 원격 `main`에 배포
- [x] `prd-flow/data-scientist` evidence-pack·explore·hypothesis 분석 스킬을 `rignore/skills` 원격 `main`에 배포
- [x] `prd-builder-discovery`에 `data-scientist` evidence-pack 선행 분석·Gate 1 근거 연계 규칙 동기화

## Pending

- [ ] `speaker-notes`를 다음 실제 덱에 적용해 Phase 1~3이 순서대로 작동하는지 확인하고, 보완이 필요한 항목을 기록한다. 말투 팩은 배포 대상이 아니다.
- [ ] `collaborative-writing`의 [행동 검증 사례](collaborative-writing/references/behavior-cases.md)를 실제 집필 요청에 적용해 범위 보존·사실 보존·확정 후 이어쓰기를 확인한다. 사례 10개는 작성됐으며 별도 행동 실행 시험은 미실행이다.
- [ ] 실제 해커톤 입력으로 forward test 후 시간 배분·Mock Judge rubric 보정
- [ ] Spec-driven QA P4의 실제 독립 label 30건 이상으로 Cohen's κ 0.6 이상과 자동 Pass precision 기준 확인
- [ ] Spec-driven QA P6의 staging 환경에서 read-only artifact root와 validator hash를 설정하고 실제 Notion Done 전이 smoke test 실행
- [ ] iOS XCUITest provider 구현
- [ ] Direct Notion Done 변경을 찾는 reconcile 정책 구현

## Spec-driven QA 현재 상태

| 단계 | 상태 | 남은 완료 조건 |
| --- | --- | --- |
| P0(스킬 구조) | 완료 | 없음 |
| P1(계약과 validator) | 완료 | 계약 변경 시 회귀 테스트를 유지한다. |
| P2(Playwright web runner) | 완료 | 실제 통합 환경은 version-pinned Playwright와 Chromium을 제공한다. |
| P3(Android MCP adapter) | 승인 실행·runtime·readiness hardening 완료 | UI hierarchy와 Android `logcat` 수집은 후속 vertical slice로 남았다. |
| P4(독립 judge와 calibration) | Judge 구현 완료, 사람 calibration 대기 | 두 사람의 독립 label 30건 이상을 확보한다. |
| P5(회사 독립 파일럿) | 완료 | 없음 |
| P6(회사 adapter 연결) | Code 구현 완료, 운영 smoke test 대기 | Fresh current-contract artifact로 실제 Notion Done 전이를 확인한다. |

## Spec-driven QA 의존성과 리스크

- iOS는 `.app.zip` 등록 contract만 있으며 실행 backend가 없다.
- Android physical device와 AAB는 현재 지원하지 않는다.
- 범용 core는 Playwright production dependency를 포함하지 않으므로 host project가 version-pinned runtime을 제공해야 한다.
- P4의 30건 calibration fixture는 계산 검증용 synthetic data다. 실제 사람 label을 넣기 전에는 semantic 자동 release gate를 활성화할 수 없다.
- 기존 P5 Android 결과는 `runbook_state` 필수화 전 artifact이므로 P6 Done 게이트 증거로 재사용하지 않는다.
- 현재 범용 validator SHA-256은 `sha256:2704231a455a6cc58cfe40dac37ba50ce75c1fe7fce347768b12fb9f9a04fc4d`다. Validator 파일을 바꾸면 회사 adapter의 allowlist도 갱신해야 한다.

## Spec-driven QA 다음 액션

Staging 환경에 `QA_ARTIFACT_ROOT`를 read-only로 mount하고 `QA_VALIDATOR_SHA256`를 pin한다. 새 bundle·scenario·runbook·result·validation receipt를 만든 뒤 QA role로 결과를 기록하고 실제 Notion Done 전이를 확인한다.
