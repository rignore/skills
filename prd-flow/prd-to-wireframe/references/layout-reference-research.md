# 레이아웃 레퍼런스 리서치

Phase 1.5에서 화면마다 실제 화면 레퍼런스를 모으고, Phase 1.7 레이아웃 3안의 출발점으로 쓰는 절차다. 글로 된 "UX best practices" 검색만으로 3안을 만들면 모델이 매번 같은 기본 배치로 돌아간다. 그래서 이 절차는 화면 이미지를 직접 보고 배치 원리를 뽑게 한다.

## 1. 제품 유형을 먼저 정한다

제품 유형과 화면에서 해야 할 일에 맞춰 출처를 선택한다.

| 제품 유형 | 판단 근거 | 예시 |
|---|---|---|
| 모니터링 | 상태 변화를 파악하고 예외에 대응한다 | 공개된 운영 대시보드 |
| B2B SaaS 관리 | 관리자가 설정·권한·사용량·과금을 다룬다 | 프로젝트 설정, 사용량·크레딧, 멤버 관리 |
| 업무 처리 도구 | 담당자가 목록에서 건을 골라 처리하고 넘긴다 | 승인함, 티켓 처리, 검수 |
| 소비자 모바일 앱 | 개인이 휴대폰에서 짧게 과업을 끝낸다 | 결제, 예약, 기록 앱 |
| 소비자 웹 서비스 | 개인이 브라우저에서 찾고 비교하고 신청한다 | 커머스, 예약, 콘텐츠 |
| 소개·랜딩 | 처음 온 사람에게 가치를 알리고 가입·문의로 이끈다 | 서비스 소개, 가격 안내 |
| 데이터 리포트 | 정해진 기간의 결과를 읽고 판단한다 | 주간 리포트, 성과 분석 |

## 2. 유형별 출처

모든 유형에서 Pinterest 검색(3절)을 함께 쓴다. Pinterest는 배치 아이디어의 폭을 넓히는 데 쓰고, 아래 "실제 화면" 출처는 그 배치가 실제 제품에서 작동하는지 확인하는 데 쓴다. 화면 하나의 레퍼런스에는 실제 화면이 1장 이상 있어야 한다. 실제 화면 출처에 같은 과업이 없으면 그 사실을 기록하고 Pinterest와 콘셉트 시안만으로 진행한다.

| 제품 유형 | 실제 화면 출처(무료, 로그인 없음) | Pinterest 검색어 방향 |
|---|---|---|
| 관제·모니터링 | Grafana 공개 데모 `play.grafana.org`, Home Assistant 데모 `demo.home-assistant.io`, IBM Carbon 대시보드 패턴 `carbondesignsystem.com/data-visualization/dashboards` | monitoring dashboard, alarm list, IoT control room, status board |
| B2B SaaS 관리 | 같은 업무를 하는 B2B 서비스의 모바일 앱 App Store 공식 스크린샷(예: `AWS Console`의 비용 요약·월말 예상), Ant Design Pro 미리보기 `preview.pro.ant.design`, Atlassian 패턴 `atlassian.design/patterns`, Shopify Polaris `polaris-react.shopify.com` | admin settings, usage billing page, team members table, credits usage |
| 업무 처리 도구 | Ant Design Pro 미리보기, Atlassian 패턴, 업무 앱의 App Store 공식 스크린샷 | inbox list detail, approval queue, split view table |
| 소비자 모바일 앱 | App Store 공식 스크린샷(`itunes.apple.com/search?entity=software&term=…` 응답의 `screenshotUrls`), Banani 무료 레퍼런스 `banani.co/references`, Material 3 `m3.material.io`, Apple HIG | mobile app {과업} screen, onboarding flow, checkout mobile |
| 소비자 웹 서비스 | 같은 과업을 하는 실제 서비스 사이트에서 로그인 없이 보이는 화면, saasframe `saasframe.io` | {과업} web page, product listing, booking flow |
| 소개·랜딩 | Inspo MCP(무료·MIT, 호스팅 주소 `inspomcp.dev/api/mcp`, 실제 사이트 832곳), Land-book(브라우저로 열기) | landing page {업종}, pricing page, hero section |
| 데이터 리포트 | Tableau Public 갤러리 `public.tableau.com/app/discover`, Carbon 대시보드 패턴 | report layout, weekly report dashboard, KPI summary |

출처 목록은 고정 정본이 아니다. 열리지 않거나 품질이 낮은 출처는 레퍼런스 적합도 로그에 적고 이 표에서 고친다. ThingsBoard 데모는 계정 로그인이, Sentry 샌드박스는 업무 이메일 입력이 필요해 넣지 않았다. 과금·사용량 같은 B2B 관리 화면은 대부분 로그인 뒤에 있고 공식 문서에도 캡처가 드물다(2026-10-09 시험에서 Vercel·Supabase·GitHub·OpenAI 문서 모두 없음). 이때는 그 서비스의 모바일 앱 App Store 스크린샷이 실제 화면을 얻는 가장 확실한 경로다. ui-design-mcp처럼 유료 서비스의 백엔드를 키 없이 호출하는 비공식 도구는 이용약관을 확인할 수 없어 쓰지 않는다.

## 3. Pinterest 검색 (Playwright)

Pinterest 공식 API는 공개 핀 키워드 검색을 제공하지 않는다. 그래서 Playwright MCP(`mcp__playwright__*`)로 브라우저 검색 화면을 직접 읽는다. Playwright MCP는 사용자 컴퓨터의 고정 프로필을 쓰므로, 사용자가 한 번 로그인해 두면 그 세션이 유지된다.

1. `browser_navigate`로 `https://www.pinterest.com/search/pins/?q={영문 검색어}`를 연다. 검색어는 영문이 결과가 많고, 한국 서비스 화면이 필요하면 한글 검색어를 하나 더 쓴다.
2. 로그인 상태를 확인한다. 본문에 "로그아웃된 상태" 문구가 있으면 썸네일 일부만 보이고 핀 링크가 0개다. 이때는 사용자에게 Playwright 창에서 직접 로그인해 달라고 요청한다. 계정 정보를 Claude가 입력하지 않는다.
3. `browser_evaluate`로 핀 목록을 읽는다. 각 핀의 링크(`a[href*="/pin/"]`), 썸네일 주소, 대체 텍스트를 가져온다. 대체 텍스트가 비어 있거나 UI가 아닌 핀(사진, 문서 서식, 타이포 견본)과 "후원 핀"(광고)은 버린다.
4. 남은 후보에서 배치 원리가 서로 다른 것을 화면당 3~5장 고른다. 핀 상세 페이지를 열어 큰 이미지(`i.pinimg.com/736x/…`)와 원본 출처 링크를 얻는다.
5. 원본 출처를 기록한다. 핀 상세의 외부 링크 중 `utm_medium=paidsoc`나 광고 도메인으로 가는 것은 원본이 아니라 광고이므로 버린다. 출처가 Dribbble·Behance면 "콘셉트 시안, 실제 제품 아님"으로 표시한다. 2026-10-09 시험에서 사용량 대시보드 검색 상위 핀의 원본은 Dribbble 시안이었다. 콘셉트 시안은 배치 아이디어로만 쓰고, 데이터 밀도·상태 처리의 근거로 쓰지 않는다.
6. `browser_take_screenshot`으로 저장할 때 파일 경로는 사용자 홈 아래여야 한다(Playwright MCP 허용 경로). 프로젝트 폴더의 `research/layout-refs/`에 저장한다.

다른 업종 검색(4절)은 Pinterest에서 일반 대시보드만 나오기 쉽다. 2026-10-09 시험에서 "mobile data usage remaining"과 "데이터 잔여량 앱 화면" 모두 통신 화면을 찾지 못했다. 이때는 그 업종의 대표 앱을 App Store에서 이름으로 찾는다(예: 통신 잔여량은 `T world`).

검색은 화면당 2~3회, 핀 상세 열기는 화면당 5회 이내로 제한한다. 대량 수집이나 자동 반복 스크롤을 하지 않는다.

## 4. 같은 과업, 다른 업종

요구사항이 똑같은 화면은 거의 없다. 그래서 화면마다 "사용자가 이 화면에서 내리는 판단"을 한 줄로 줄이고, 같은 판단을 하는 다른 업종 화면을 2장 이상 찾는다.

- 예: AI 크레딧 사용량 화면의 판단은 "남은 양으로 이번 달을 버틸 수 있는가"다. 같은 판단을 하는 화면은 클라우드 비용 대시보드, 통신 데이터 잔여량, 은행 월 지출 분석이다.
- 예: 설비 알람 목록의 판단은 "지금 먼저 처리할 것이 무엇인가"다. 같은 판단을 하는 화면은 장애 대응 콘솔, 고객 문의 큐, 배송 예외 목록이다.

## 5. 기록

레퍼런스는 `{project}/research/layout-refs/{nn}-{screen-slug}.md`에 화면별로 적는다. 이미지 파일은 같은 폴더에 두고 git 추적에서 뺀다(`research/layout-refs/*.png` 등을 `.gitignore`에 추가). prd-flow 모노레포는 커밋하면 자동 배포되므로 남의 제품 화면이 배포물에 섞이지 않게 한다. 기록 파일에는 아래 표만 남긴다.

| 번호 | 출처 URL | 종류 | 배치 원리 | 정보 계층 | 주요 조작 |
|---|---|---|---|---|---|
| R1 | 실제 URL | 실제 화면 / 콘셉트 시안 / 디자인 시스템 패턴 | 예: 위 요약 숫자 띠 + 아래 추이 그래프 | 예: 잔여량이 가장 크고 기간 선택이 오른쪽 위 | 예: 기간 탭 전환, 행 클릭 시 상세 |

레퍼런스의 문구·브랜드·이미지를 프로토타입에 옮기지 않는다. 가져오는 것은 배치 원리와 정보 계층, 조작 방식뿐이다.

## 6. 3안과의 연결

- 레퍼런스를 모으기 전에 화면별 정보 항목 목록이 있어야 한다(SKILL.md Phase 1.5 시작 조건). 레퍼런스에서 본 정보 항목이 목록에 없으면 3안에 바로 넣지 않고 "추가 제안"으로 분리해 사용자에게 채택 여부를 묻는다(SKILL.md Phase 1.7 정보 항목 대조). 2026-10-09 시험에서 이 조건 없이 AWS 화면의 "지난달 대비 증감"이 정보 항목째 들어왔고, 사용자가 바꾼 명칭(충전 팩 잔액, 추가 구매 문의)도 이전 명칭으로 되돌아갔다.

- Phase 1.7의 레이아웃 3안은 각각 다른 레퍼런스에서 출발한다. 안마다 출발한 레퍼런스 번호(R1 등)와 무엇을 가져왔는지 한 줄을 적는다.
- 3안이 같은 레퍼런스나 같은 배치 원리에서 나왔으면 다시 만든다.
- 3안 중 1안 이상은 "같은 과업, 다른 업종" 레퍼런스에서 출발한다.
- 레퍼런스가 디자인 시스템 금지 패턴이나 공통 필수 규칙과 충돌하면 배치 원리만 가져오고 충돌 부분은 디자인 시스템을 따른다.
- 대안을 실제 화면에서 비교한다. 색상과 부품은 프로젝트 규칙을 지킨다.

## 7. 적합도 확인

이 절차가 프로젝트에 맞는 레퍼런스를 가져오는지는 아직 검증되지 않았다. 매 실행 뒤 레퍼런스 적합도 로그에 한 줄씩 남기고, 같은 문제가 2개 이상 프로젝트에서 반복되면 이 문서의 출처 표나 검색어 방향을 고친다.
