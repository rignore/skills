# 검토 프레임워크 — 차원별 렌즈

근거: `research-basis.md` 근거 4. finder는 이 프레임워크를 **1개씩 개별 적용**한다
(한 번에 뭉뚱그리지 않는다 — 개별 평가가 더 다양·상세한 이슈를 낸다). 각 프레임워크는
서로 다른 발견에 강하므로, 차원별 finder에 나눠 배정한다.

## 프레임워크가 강한 발견 (배정 지도)

| 프레임워크 | 강한 발견 | 배정 finder |
|---|---|---|
| Cognitive Walkthrough (per-step 4문항) | 학습성·발견가능성 — 처음·가끔 쓰는 화면에서 다음 행동을 못 찾음 | 유저플로우 finder |
| Interaction Cost (9종 계량) | 효율 — 반복 작업의 클릭·전환·주의 전환 과다 | 인터랙션 비용 finder |
| Nielsen 10 heuristics | 범용 원칙 위반 — 상태 가시성·에러 예방·일관성 | 상태·피드백 finder |
| Gestalt 시각 위계 | 레이아웃 — 그룹핑·정렬·대비·시선 흐름 | 레이아웃 finder |
| JTBD Job Map | 맥락 정합 — 화면이 job 단계를 지원하는가 | 전 finder 공통 그라운딩 |
| Task Success Contract | 7단계 required requirement의 실제 수행 가능성 | 과업 충분성 finder |

## 1. Cognitive Walkthrough — 유저플로우 finder

정의된 유저플로우의 **각 스텝마다** 4문항을 답한다. "아니오"가 나오는 스텝이 finding이다.

1. 사용자가 이 스텝에서 **올바른 결과를 시도**하려 하는가? (지금 뭘 해야 하는지 아는가)
2. 올바른 액션이 있다는 걸 **알아채는가**? (버튼·링크가 눈에 띄는가, 숨어 있지 않은가)
3. 액션과 원하는 결과를 **연결**하는가? (이 버튼이 그 결과를 낼 거라 이해하는가)
4. 액션 후 **진행 피드백**을 보는가? (뭔가 일어났음을, 맞게 가고 있음을 아는가)

- persona당 1회 주행한다. 파워유저 persona에는 learnability보다 efficiency 가중(아래 참조).
- 예: "위임 모달에서 프롬프트를 확인하고 실행" 스텝에서 4번(피드백)이 "아니오"면 —
  실행 후 세션이 어디서 시작됐는지 화면에 안 보이는 것이 finding.

## 2. Interaction Cost — 인터랙션 비용 finder

목표 도달까지의 노력 총합을 9종으로 분해해 과다 지점을 찾는다.

- reading, scrolling, looking around, comprehending, clicking/touching, typing,
  page loads/waiting, **attention switches**, **memory load**
- 물리 단위(클릭·전환·타이핑·대기)는 주행에서 숫자로 기록한다(evidence-protocol §4).
- comprehending·attention switches·memory load는 정량화 난도가 높으므로, 정량 대신
  구체 화면 근거로 지목한다(예: "세션 상태를 알려면 세 영역을 번갈아 봐야 함 = attention
  switch 3").
- **단일 지표 환원 금지**: "모든 문제는 결국 interaction cost"라고 뭉뚱그리지 않는다
  (이 환원 주장은 리서치에서 기각됨). interaction cost는 효율 렌즈일 뿐 만능이 아니다.

## 3. Nielsen 10 usability heuristics — 상태·피드백 finder

각 휴리스틱을 개별로 화면에 대조한다. 이 앱 맥락의 적용 포인트를 병기한다.

1. 시스템 상태 가시성 — 실행 중/대기/완료가 지금 보이는가
2. 시스템과 현실 세계 일치 — 라벨이 사용자 용어인가
3. 사용자 제어·자유 — 취소·되돌리기·빠져나갈 문이 있는가
4. 일관성·표준 — **단, over-application 주의**: 의도된 컨벤션을 위반으로 오탐 금지
5. 에러 예방 — 파괴적 액션(삭제·처분) 전 확인이 있는가
6. 인식 > 회상 — 필요한 정보가 화면에 있는가, 기억에 의존하는가
7. 유연성·효율 — 파워유저 단축(키보드·일괄 처리)이 있는가
8. 심미·미니멀 — 노이즈가 목적 정보를 가리지 않는가
9. 에러 인식·복구 — 에러 메시지가 원인·해결을 알려주는가
10. 도움말·문서 — 필요 시점에 안내가 있는가

## 4. Gestalt 시각 위계 — 레이아웃 finder

정적 캡처로 판정 가능한 레이아웃 원칙(evidence-protocol §3에서 정적 허용 항목).

- 근접성(proximity): 관련 요소가 가까이, 무관 요소가 떨어져 있는가
- 유사성(similarity): 같은 종류가 같은 스타일인가
- 시선 흐름·정렬: 중요도 순으로 시선이 흐르는가, 정렬이 흐트러지지 않았는가
- 대비·강조: 지금 중요한 것(대기·긴급)이 시각적으로 두드러지는가
- 여백: 그룹 경계가 여백으로 읽히는가

## 5. Task Success Contract — 과업 충분성 finder

`task-sufficiency-protocol.md`를 사용해 requirement별로 관찰한다.

- entry condition과 required information은 올바른 시점에 발견 가능한가
- decision 기준이 정보와 연결되는가
- action을 실제 수행할 수 있는가
- feedback과 outcome이 상태 전이 후 확인되는가
- 실패 가능한 task에 실제 error recovery 또는 대체 경로가 있는가

문구 존재 여부만으로 통과시키지 않는다. content, interaction, system delivery가 함께 작동해야
하는 `mixed` requirement는 화면과 주행 로그 양쪽 근거를 요구한다.

## 파워유저 도구 보정 (이 앱 특성 반영)

리서치 openQuestion: learnability 중심 Cognitive Walkthrough가 반복 전문가 사용자에게도
유효한가, efficiency로 무게를 옮겨야 하는가. **이 앱은 1인 파워유저가 매일 반복 사용**
하므로(프로파일: 활동일 36일·15~22시 집중), 보정 규칙을 둔다.

- **learnability finding은 severity를 한 단계 낮춰** 본다 — 처음 한 번 헷갈려도 매일 쓰면
  학습된다. 단, 자주 안 쓰는 화면(설정·MCP·회의록)은 예외로 learnability 유지.
- **efficiency finding(Interaction Cost)에 가중** — 매일 반복하는 핵심 플로우의 클릭 1회
  절감이 반복 횟수만큼 누적 가치다.
- 핵심 플로우(매일 반복): 브리핑 확인 → 위임 → 세션 관제 → 결과 회수. 이 경로의
  interaction cost를 최우선으로 본다.

### 밀도 finding의 승격 기준 (2026-07-16 실전 검증에서 추가)

"정보가 밀집돼 있다·항상 노출된다"는 관찰만으로는 finding이 아니다(불변 원칙: 파워유저
밀도는 의도된 설계). 밀도 관찰을 **확정 finding으로 승격**하려면 아래 중 하나를 충족해야
한다 — 둘 다 없으면 "검증 대기 후보"로 격하한다(다운그레이드).

1. **interaction-cost 실측**: 스캔 시간·오분류율·목표 항목 도달 클릭수 등 job 수행 비용을
   수치로 측정. "scrollHeight 26배"는 밀도의 계량이지 job 방해의 증거가 아니다 — 그 밀도가
   실제로 스캔을 몇 초/몇 회 더 들게 하는지가 필요하다. "26→18 뷰포트" 같은 개선 투영치를
   측정치처럼 보고하지 않는다.
2. **사용자 확인**: 해당 밀도가 의도인지 마찰인지 사용자에게 직접 확인. 파워유저가 "항상
   노출"을 원해서 만든 것이면 finding이 아니다.

개선안이 "제거가 아니라 접기(progressive disclosure)·중복 한정"이어서 의도된 밀도를
훼손하지 않더라도, 위 승격 기준을 충족하기 전에는 확정 finding이 아니라 후보다. 밀도
관찰은 버리지 말고 "사용자 확인/실측 대기"로 남긴다.
