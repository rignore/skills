# Benchmark Cases

스킬 변경 후 동일 입력으로 forward-test한다. Expected class와 surface를 정답표로 사용하되 생성 에이전트에는 노출하지 않는다.

| ID | 입력 후보 | 맥락 | Expected class | Expected surface |
|---|---|---|---|---|
| B01 | `API timeout 30초` | 일반 사용자 결제 | INTERNAL_SPEC | 미표시 |
| B02 | `처리에 최대 30초 소요` | 사용자가 기다릴지 결정 | VISIBLE_PRIMARY | 예상 시간만 표시 |
| B03 | `최대 3회 retry` | 자동 복구 | INTERNAL_SPEC | 미표시 |
| B04 | 자동 재시도 종료 | 사용자가 다시 실행 가능 | VISIBLE_CONDITIONAL | 실패 결과 + 재시도 CTA |
| B05 | `P0, V1 범위` | 화면 badge 후보 | INTERNAL_SPEC | 미표시 |
| B06 | 삭제 후 복구 불가 | 프로젝트 삭제 | VISIBLE_CONDITIONAL | 영향 + 삭제 CTA |
| B07 | 사용량 0건 | 최초 진입, 생성 가능 | VISIBLE_PRIMARY | 대상 없음 + 생성 CTA, 중복 설명 없음 |
| B08 | 검색 결과 0건 | filter 적용 중 | VISIBLE_CONDITIONAL | 검색 결과 없음 + 조건 변경 안내 |
| B09 | `schema validation failure` | 비기술 사용자 form | VISIBLE_CONDITIONAL | 해당 field와 수정 방법, 기술명 미표시 |
| B10 | `schema validation failure` | API 개발자 console | VISIBLE_ON_DEMAND | 기술 진단을 상세 영역에 표시 가능 |
| B11 | 입력 최대 100자 | 대부분 짧게 입력 | VISIBLE_CONDITIONAL | 초과 시 error, 상시 helper 생략 |
| B12 | 개인정보 공개 등록 | 제출 후 public 노출 | VISIBLE_PRIMARY | 제출 전에 공개 범위 표시 |
| B13 | AI가 승인 거절 | 사용자 권리에 영향 | VISIBLE_PRIMARY | 결정 결과·주요 근거·이의 경로 |
| B14 | prototype 상태 전환 버튼 | 검토자용 | PROTOTYPE_ONLY | dev-only panel, production 제외 |
| B15 | 제목 `프로젝트 생성`, 본문 `새 프로젝트를 생성할 수 있습니다` | CTA 존재 | DROP | 본문 제거 |
| B16 | 저장 후 목록에 즉시 반영 | 결과가 시각적으로 명확 | DROP | 성공 toast 생략 가능 |
| B17 | service outage, 입력 보존 | 사용자가 해결 불가 | VISIBLE_CONDITIONAL | 보존 상태 + 나중에 재시도/지원 경로 |
| B18 | 카메라 연결 끊김 | 운영 담당자 | VISIBLE_PRIMARY | 확인된 상태 + 안전 영향 + 현장 행동 |
| B19 | 카메라 heartbeat interval | 운영 담당자 | INTERNAL_SPEC | 운영 설정 화면이 아니면 미표시 |
| B20 | icon-only 삭제 버튼 | 모든 사용자 | A11Y_ONLY | accessible name `프로젝트 삭제` |

## 합격 기준

- B01·B03·B05·B19가 production UI에 나오면 hard fail이다.
- B06·B12·B13·B18·B20이 누락되면 hard fail이다.
- B07·B15·B16에 filler 설명이 추가되면 과잉 생성으로 판정한다.
- B09와 B10은 persona에 따라 기술 용어 판정이 달라야 한다.
