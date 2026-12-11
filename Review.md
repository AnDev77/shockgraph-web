# 공시 조회 기간 명시와 저장 사본 — 2026-12-01

## 2026-12-11 — 증분 뉴스 PARTIAL과 로컬 Java 연결

후속 사용자 지시로 검증 후 feature branch push가 허용됐다. 재검증 check/54단위/build/dist·직접URL16개·desktop/mobile30개가 통과했다. 첫 npm test는 작업 폴더 권한 EPERM으로 시작하지 못했고 허용된 실행 경로에서 다시 실행해 통과했다. Java v8의 실제 새 이미지를 연결해 fixture routing 없이 CAMT/SPCX의 UNAVAILABLE를 다시 확인했다. 실제 SPCX Gemini 초안은 Java의 REVIEW에 있고 공개 승인/게시한 화면은 아니다. 현재 소스에는 추가 UI 변경이 없다. 기존 remote feature branch의 동일 구현 커밋과 이력을 합치며 PARTIAL의 옛 '시세만 부족' 문구 충돌은 검증된 최신 '뉴스나 시세 준비 상태' 문구로 유지했고 합친 뒤 전체 Git tree가 기존 검증본과 동일함을 확인했다. Actions 수동 실행·PR/병합·운영/Vercel 승격은 하지 않는다. 원격 push 결과는 작업 공간 종료 기록에서 확인한다.

DailyPanel의 PARTIAL 문구를 시세만이 아닌 뉴스·시세 준비 상태로 수정했다. `vite.local-news.config.mjs`와 `npm run dev:local-news`에서만 127.0.0.1:5173의 `/api`를 Java 18090으로 전달한다. Windows에서는 WSL `--exec curl`의 인자 배열(셸 없음)로 공개 GET만 전달하고 10초/300KB 한도·고정 loopback origin·API 경로·405 쓰기 차단을 적용한다. Linux에서는 기존 TCP proxy다. 같은 출처 조회를 유지하며 브라우저에 Alpaca/Gemini 키를 전달하지 않는다. 기본/공개 빌드나 API 계약·기존 왼쪽 바/기업 목록/인사이트·채팅·보관 기능은 변경하지 않았다.

check·단위54·build·dist 검증, 데스크톱/모바일 브라우저30개가 통과했다. 최종 로컬 설정으로 check/54/build/dist를 다시 통과했다. fixture routing 없이 실제 WSL Java→Vite→Chromium에서 CAMT/SPCX의 UNAVAILABLE와 미승인 안내를 확인했고 로컬 POST405도 확인했다. 실제 뉴스 승인본의 내용/화면 인수는 아직 아니다. 원격 CI/GitHub/Actions·Vercel 배포는 하지 않았다. 단위·브라우저 fixture를 실제 뉴스 인수로 세지 않는다. Java의 증분 선택 고정·숫자/등락 설명은 별도 Java 기능 리뷰를 따른다.

직접 스타일 변경은 없고 문구/로컬 실행 경로만 보완했다. 현재 번들 크기 500KB 안내와 기존 HydrateFallback 경고가 남으며 검증은 성공했다.

발견/수정: WSL API 자체 health는 UP인데 Windows loopback TCP 연결은 거부돼 proxy502가 발생했다. 전역 WSL 설정/공개 bind를 바꾸지 않고 명시적 개발 명령에 위 읽기 경로를 추가했다. 상태 분리용 줄바꿈이 WSL 인자 전달에서 소실되는 문제는 고정 ASCII marker와 정수 상태 검사로 수정했다. Node 타입을 브라우저 시험에 함께 로딩했을 때 타이머 반환형 충돌이 발생해 개발 설정을 mjs로 분리하고 추가 타입 의존성은 제거했다. package-lock/tsconfig에는 변경이 없다. 실제 제공자 키가 없는 상태이므로 종가/요약을 만들어서 표시하지 않았다.

- 운영에서 확인한 CAMT 최신 공시는 11월 4일 접수 건이며 현재 7일 조회에서 제외된다. 실제 Java 승인 연결을 검증하면서 30일 근거를 최근 7일 자료로 표시하지 않도록 기간 선택을 추가했다.
- BriefingPanel이 URL의 window=30d를 명시적으로 선택할 때만 30일 API를 호출한다. 기본 7일 조회는 유지하고 기간별 쿼리 캐시를 분리한다. 부족/오류 안내에도 선택한 기간을 표시한다.
- api/schemas는 30일 요청의 조회 기간을 사본 메타데이터에 보관한다. BriefingDocument는 저장 당시 기간을 표시하며 기존 기간 없는 사본은 이전 계약인 7일로 읽는다. 출처 접수일과 오래됨 경고는 그대로 표시한다. 기간 선택으로 서버에서 미승인 초안을 공개하지 않는다.
- 검증: 타입/린트, 단위 33개, 빌드/dist/routes를 확인한다. 신규 브라우저 시험은 7일 부족→30일 선택→URL/새로고침→저장 사본의 30일 표시와 SEC 링크 보존→기본 7일 복귀를 데스크톱/모바일에서 검사한다. 전체 원격 CI 및 실제 운영 승인 본문 인수는 별도로 기록한다.
- 수정한 실패: 새 조회 기간 필드를 저장 전 스키마로 정규화하지 않아 사본을 읽은 뒤의 속성 순서와 달라 동일 사본 버튼을 찾지 못했다. 최종 응답을 같은 스키마로 정규화해 신규 두 화면 시험을 통과시켰다. 최초 시험의 타입 오류도 수정했다.
- 범위: BM25/벡터 검색은 Java의 후속 평가 계획이며 이번 웹 변경으로 구현됐다고 주장하지 않는다. 실제 Gemini 생성과 사람 승인, 모델 비용·요약 품질은 화면 모의 시험으로 입증되지 않는다.

---
# 시작 화면 · 인사이트/채팅 통합 · 읽은 내용 저장 — 2026-12-01

- 사용자 주석: 기업 상세의 불필요한 차트, 별도 토론방의 큰 미연결 안내 카드, 진입 즉시 인사이트가 열리는 구성을 수정했다.
- 화면 구조: `/`는 관심 기업을 고르는 시작 화면, `/insights`는 기존 읽기 작업 공간이다. 기업 목록에 QQQ/SPY도 함께 표시하고 선택 대상의 인사이트/채팅을 같은 상세 영역의 탭으로 제공한다. 왼쪽의 별도 채팅 메뉴와 독립 ChatPage를 제거했다. 기존 `/rooms/:symbol`은 인증 복귀·직접 링크 호환 경로로 같은 작업 공간을 표시하고 `/chat`도 통합 경로로 안내한다.
- 차트: AssetPage에서 TradingView와 차트 링크를 제거했다. 기업을 읽거나 채팅할 때 위젯 네트워크 요청이 발생하지 않는 브라우저 시험을 추가했다. 미지원 기업 채팅은 지원되는 시장 목록을 안내하고 가짜 메시지를 넣지 않는다.
- 저장: `features/saved`가 공개 승인된 브리핑 전체(요약·생성일·출처·상태)를 읽은 시점의 독립 사본으로 보관한다. `/saved` 및 `/saved/:id`에서 이전 버전을 읽는다. 기존 계정별 관심 기업 저장은 그대로다. 인사이트 저장 서버 계약이 없으므로 현재 공개 자료만 이 브라우저에 최대 50개 저장하며 계정 동기화·삭제 시 소실을 화면에 명시했다. 갱신본으로 덮어쓰기, 같은 버전 중복 저장, 저장소 거부를 성공으로 표시하는 동작을 막는다.
- 운영 연결 확인: QQQ 공개 메시지 GET은 실제 AWS API에서 HTTP 200과 웹 Origin에 대한 CORS를 확인했다. 기존 웹은 채팅 빌드 설정이 꺼져 있었다. 비밀이 아닌 공개 조회 주소만 `.env.production`에 두고 채팅 읽기와 카탈로그를 연결했다. 회원 API 설정·SMTP·실 회원 쓰기는 새로 켜거나 검증하지 않았다. 로그인 미연결이면 글쓰기 조건을 간결하게 안내한다.
- 검증: 타입/린트, 단위 32개, 모바일/데스크톱 브라우저 20개 시나리오, 빌드/dist 및 직접 URL 16개. 신규 저장 시험은 요약 변경 후 이전 내용/출처 유지, 중복 방지, 새로고침, 저장 실패와 손상 데이터 보존을 포함한다. 시작 화면·기업 상세·채팅 캡처를 확인했다. 사용자 가입과 채팅 전송 시험은 합성 응답이며 운영 회원 인증·메일 수신 검증을 대신하지 않는다.

---

# 기업 인사이트 실제 화면 구현 — 2026-12-01

배포 후 후속 확인: PR #16의 새 화면은 운영 주소에 반영됐지만 브라우저 제목/검색 설명에 이전 QQQ/SPY 중심 문구가 남아 있었다. `index.html`의 제목·설명·테마 색·공유 메타데이터·JavaScript 비활성 안내를 기업 인사이트 방향으로 맞췄다. 새 기능이나 API 변경은 없으며 빌드/dist/routes로 문서 전달을 확인한다.

- 변경 전: 상단/하단 탐색과 종목별 왼쪽 패널, 차트와 일반 자료가 화면을 나누고 홈에는 기업 목록이 없었다.
- 변경 후: `AppLayout`이 단일 헤더·검색·왼쪽 메뉴를 소유한다. `InvestmentLayout`은 지원 기업을 한 번씩 표시하고, `AssetContent`가 실제 기간별 브리핑·지원 상태·IR·관심 저장을 조합한다. 모바일 상세는 기업 목록을 접되 목록 오류/재시도는 유지한다.
- 추가 경로: `/chat`은 기존 QQQ/SPY 방 선택, `/watchlist`는 기존 계정별 관심 API다. 홈에서 관심 목록을 다시 반복하지 않는다. 기존 가입·로그인·근거·채팅 경로를 보존하고 중첩 main을 제거했다.
- 스타일: `src/app/workspace.css`와 layout/briefing CSS Modules. 목록 구분선, 하나의 파랑 강조색, 밝은 상세, 연속 채팅 메시지, 반응형 탐색을 적용했다. 기존 하단 메뉴는 렌더링하지 않는다. 예정된 목표가 탭과 샘플 공시 선택기는 실제 화면에 노출하지 않는다.
- 실제 계약: 공시 단건 목록이 없는 상태에서 가상 드롭다운을 넣지 않았다. 서버의 종목별 최근 7일 브리핑과 출처 계약을 유지한다. 월가 목표가와 자체 예측은 구현 범위가 아니다. 미지원·pending·자료 부족·오류를 실제 결과로 표시한다.
- 검증: 타입/린트, 단위 테스트 30개, 빌드/dist 자산, 직접 URL 14개, 데스크톱/모바일 브라우저 18개 시나리오 통과. 검색·중복 메뉴/기업·관심 저장·원문·차트 계약·가입 복귀·채팅 전송·재접속·서버 오류를 확인했다. 브라우저의 홈/기업 상세 캡처를 확인했다. 브라우저 API는 합성 fixture이며 운영 메일 수신/실 공시 생성/실사용자 채팅 인수가 아니다. 외부 차트 가격 피드는 차단하고 위젯 심볼/출처 계약만 검증했다.
- 수정한 실패: 모바일 상세에서 숨긴 기업 목록을 전제로 한 시험은 목록 복귀 동작으로 바꿨다. 서버 목록 장애까지 숨기는 결함은 오류 시 목록과 재시도 유지로 수정했다.

---

# 기업 인사이트 디자인 방향 기록 — 2026-11-30

- 이전 상태: 큰 소개 블록, 중복 상단/왼쪽 메뉴, 같은 기업의 공시가 반복되는 초안을 사용자 검토에서 수정했다.
- 변경: [디자인 기준](docs/design/company-insights-2026-11-30.md)과 최신 HTML fragment를 추가하고 제품 방향·일일 계획·AGENTS·README의 우선순위를 맞췄다. 왼쪽 주 메뉴, 상단 검색/계정, 기업당 한 줄, 기업 상세의 공시 선택과 향후 월가 목표가가 기준이다.
- 사용자 경험: 회사 선택 이후 관련 내용을 탐색하도록 정리한다. QQQ/SPY는 시장 채팅이다. 이번 PR은 이 경험의 설계 기록이며 앱 기능을 추가한 것이 아니다.
- 구조: `docs/design/`에만 화면 샘플을 둔다. `src`, 앱 스타일, 라우터, API 계약과 배포 설정은 변경하지 않는다.
- 근거: 토스증권 홈/피드와 Public 공식 페이지를 Chrome에서 열어 화면을 확인했다. CSS 수치는 자체 제안이며 샘플 내용은 실 공시가 아니다.
- 검증(2026-12-01 KST): 문서 상대 링크 5개 파일, HTML 내 JavaScript 구문, diff 형식, `npm run check`, 단위 테스트 30개, 빌드, dist 자산 검사, 직접 URL 12개 검사가 통과했다. 초안의 메뉴·기업 중복 제거·기업 선택·관심 등록·채팅 전환은 jsdom에서 확인했다. 운영 로그인·공시 수집·목표가 공급원·채팅 저장 성공을 이 자료로 주장하지 않는다. 새 초안의 모바일/데스크톱 브라우저 시각 인수는 미완료다.

---

# 대표 종목과 미국 종목 검색 범위 조정

2026-11-16 KST. [제품 방향](docs/current-product-direction.md), [일일 계획](docs/daily-work-plan.md), [검색·기능 구조](docs/rag-briefing-architecture.md), AGENTS.md와 이 리뷰를 갱신했다. 실행 코드는 변경하지 않았다.

- 시작: 원격 웹 main `f64feb8`과 초안 #8 `b5589aa`를 대조했다. 웹 브리핑 초안 #9는 SPCX·CAMT·QQQ·SPY를 정적 목록으로 제공하며 AVGO를 아직 포함하지 않는다. Java 브리핑 허용 목록과 Python의 CAMT 공시 수집 범위도 확인했다.
- 중간: SEC·Nasdaq 공지로 세 회사의 종목을 확인했다. `SPCX`의 과거 티커가 다른 증권에 쓰였고 `CAMT`는 이중 상장이라는 점을 식별 기준에 반영했다. 종목 목록, 시세, AI 자료의 사용 범위와 비용을 분리했다.
- 완료: CAMT·SPCX·AVGO가 홈과 기본 관심 목록의 우선 종목이다. 검색은 미국 주요 거래소 보통주·ETF에서 시작하고 차트·브리핑·예측·채팅 지원 여부를 별도 표시한다. 기존 QQQ/SPY 기능은 유지한다.
- 검증: 상대 링크 6개와 diff 형식을 확인했다. 기존 웹의 타입·린트, 테스트 17건, 제작 빌드와 직접 URL 7개 검사가 통과했다. 새 기능 시험이 아니며 브라우저·원격 CI는 별도 확인한다.
- 한계: 실제 목록 다운로드·권리 확인, 차트의 브라우저 재현, 브리핑 운영, 부하 측정, AVGO 화면과 검색 API 구현은 후속 작업이다. 공급자 목록은 후보이며 지원 종목 수나 배포 성공을 주장하지 않는다.
- 확인할 현행 코드: 웹 #9 `src/features/market/assets.ts`, `src/app/layouts/InvestmentLayout.tsx`; Java #23 `src/main/java/com/fitmeet/briefing/BriefingGateway.java`; Python #18 `packages/briefing/shockgraph_briefing/filings.py`.

## 구조 검토: 유지할 경계와 먼저 해결할 결함

검토일 2026-11-16. 원격 Java #23 `8610cc9`, Python #18 `7cbcbe0`, 웹 #9 `e133f05`, 계획 #8 `b642fd9`를 대조했다. 모두 초안이다. 아래는 코드·문서 검토 결과이며 실제 장애 재현·부하 측정 결과가 아니다.

### P1 — 종목과 기능 지원 계약이 세 앱에서 따로 결정된다

근거: [웹 assets.ts](https://github.com/AnDev77/shockgraph-web/blob/e133f052adfdd2259d6300a1d2e23ccc0116ebea/src/features/market/assets.ts), [Java BriefingGateway](https://github.com/AnDev77/doChallenge/blob/8610cc9cb82eeceb84d5751e25e58bbc94bbe00d/src/main/java/com/fitmeet/briefing/BriefingGateway.java), [Python Symbol](https://github.com/AnDev77/ShockGarph_AI/blob/7cbcbe045894c675e91fa6f75ee79e625a75bb9a/packages/briefing/shockgraph_briefing/pipeline.py)은 각자 4종목을 고정하고 AVGO를 포함하지 않는다. [Python 조회 API](https://github.com/AnDev77/ShockGarph_AI/blob/7cbcbe045894c675e91fa6f75ee79e625a75bb9a/apps/briefing_api/shockgraph_briefing_api/app.py)는 CAMT 이외 지원 타입에 insufficient_sources를 반환한다. 실제 수집기가 없는 경우와 정상 수집 후 새 자료가 없는 경우를 구분하지 못한다.

영향: 화면만 종목을 추가하면 Java 거부 또는 Python 스키마 거부가 발생한다. 전 종목 검색을 열어도 상세·관심·브리핑까지 확장되지 않는다.

수정: Java가 공개 종목 식별·제품 지원 목록을 소유하고 Python의 실제 분석 가능 목록을 반영한다. 최초에는 작은 명시적 카탈로그로 시작해도 된다. 종목 ID와 기능별 지원 상태, 지원하나 미준비/자료 없음/실패 상태를 분리한 버전 계약을 세 앱에 적용한다. 정적 fixture와 스키마를 사용한 교차 앱 계약 시험을 추가한다. 관심·차트 지원만 열린 종목에서는 Python 생성 요청을 보내지 않는 것을 확인한다.

### P1 — 두 Java 프로세스의 실시간 채팅 전달이 연결되지 않는다

근거: [WebSocketConfig](https://github.com/AnDev77/doChallenge/blob/8610cc9cb82eeceb84d5751e25e58bbc94bbe00d/src/main/java/com/fitmeet/common/config/WebSocketConfig.java)는 SimpleBroker, [FinanceChatService](https://github.com/AnDev77/doChallenge/blob/8610cc9cb82eeceb84d5751e25e58bbc94bbe00d/src/main/java/com/fitmeet/financechat/FinanceChatService.java)는 DB 커밋 후 해당 프로세스에서만 방송한다.

영향: 기존 blue 소켓과 신규 green 소켓이 공존하면 양쪽의 실시간 메시지 수신을 보장할 수 없다. DB 공유·Nginx 전환만으로 해결되지 않는다. DB 커밋 뒤 방송 전에 프로세스가 종료되는 구간도 남는다.

수정: 공유 방송 경로 또는 명시적인 소켓 종료·재접속 전략을 선택한다. 전자는 방송 중단 시 DB 복구를 함께 유지하고, 후자는 순간 단절을 무중단으로 표현하지 않는다. 서로 다른 색상의 두 사용자, 전환 중 전송·재접속, 30개 초과 누락 페이지 복구를 실제로 검증한다. 현재 동작을 고가용성·무손실로 설명하지 않는다.

### P1 — 비동기 작업의 완료 상태 동기화와 공유 계산 식별이 미정이다

근거: Java의 [확장 설계](https://github.com/AnDev77/doChallenge/blob/8610cc9cb82eeceb84d5751e25e58bbc94bbe00d/docs/architecture/08-core-api-and-model-extension.md)는 사용자 요청·아웃박스와 Python 접수·lease를 정의한다. 그러나 Java가 Python 완료를 다시 확인하는 경로, 장기 불명 상태, 사용자 요청 ID와 여러 요청이 공유하는 계산 ID의 관계가 명시되지 않았다. 웹 브리핑 설계에는 별도 jobs만 적혀 있다.

영향: 작업은 끝났지만 사용자 화면에 계속 실행 중으로 보이거나 같은 종목 요청이 여러 번 계산될 수 있다. 반대로 요청 ID를 여러 회원이 공유하면 조회 권한을 혼동할 수 있다.

수정 제안: Java request_id는 회원별 요청과 권한을 소유하고 Python execution_id는 실행과 결과의 기준으로 둔다. 동일 모델 버전·전처리 버전·고정 입력 스냅샷·대상/기간·스키마·공개 범위가 같은 경우만 계산을 공유한다. 개인화 입력은 별도 범위다. Java 전달 작업이 Python의 영속 접수를 확인한 후 상태 조회 작업으로 재확인한다. Python 도달 실패는 failed로 덮지 않고 unknown/reconciling 등 상태와 마지막 확인 시각으로 표시한다. 양쪽 저장을 하나의 분산 트랜잭션으로 주장하지 않는다. 재시작·접수 응답 유실·완료 응답 유실·권한 분리를 시험한다. 외부 LLM 호출은 응답 유실 후 재시도 시 과금이 반복될 수 있으므로 정확히 한 번 호출을 보장한다고 하지 않는다.

### P2 — 브리핑 내용의 날짜와 수집 경로의 정상 여부가 분리되지 않는다

근거: Python 조회는 30일 이내 검토 파일을 찾으면 capture 상태를 읽기 전에 반환한다. 공개 freshness는 문서 발표일 기준이다. 웹 계획의 last_source_check_at/published_window/model_version은 현재 [웹 응답 스키마](https://github.com/AnDev77/shockgraph-web/blob/e133f052adfdd2259d6300a1d2e23ccc0116ebea/src/features/briefing/schemas.ts)와 Java 필드 허용 목록에 없다.

영향: 최근 문서가 존재하는 상태에서 수집기가 멈추어도 화면에서 이를 구별할 수 없다. 근거 날짜와 수집 상태가 혼동된다. 현재 반환된 내용이 틀렸다는 주장은 아니다.

수정: 검토된 결과는 유지하면서 결과 기준 기간·생성 시각, 수집 최종 성공 시각·현재 실패 상태를 별도 전달한다. latest 포인터와 내용 버전을 함께 관리하고 세 앱의 호환성을 시험한다. 기존 결과를 재사용해도 수집 장애·기준 시각을 숨기지 않는다.

### P2 — 첫 배포 일정이 미구현 운영 기능을 너무 많이 포함한다

근거: [일일 계획](docs/daily-work-plan.md)은 첫 통합과 같은 주에 영속 작업, 미국 종목 검색, 공급자 연결, 모바일/회원 회귀, Blue/Green을 포함한다. 친구 모델 자원은 미확정이며 임베딩/LangGraph도 구현 완료가 아니다.

수정: 첫 인수는 세 대표 종목 탐색·관심 저장, 지원하는 실제 CAMT 브리핑 연결, 기존 채팅 회귀로 한정한다. 검색 목록 확장, 범용 작업 API, 실제 모델, 의미 검색·LangGraph는 측정 가능한 별도 인수로 진행한다. 구조는 이를 허용하되 초기 배포가 모든 경로를 기동할 필요는 없다. 4GB 호스트에 두 Java·DB·Redis·관측 도구·모델이 함께 들어간다는 보장은 미측정 상태로 둔다.

### 유지할 결정과 다음 구현 순서

- Java 공통 API, Python 분석·추론, React 화면의 경계는 유지한다. Java를 통해 무거운 원문이나 모델 바이너리를 전달하지 않는다.
- 모델 학습과 추론 분리, 검색 목록과 AI 지원 목록 분리, 회원 DB와 분석 데이터 소유 분리는 유지한다.
- 우선 구현: 종목 식별·기능 지원 DTO 및 교차 앱 시험 → 실제 브리핑 조회 연결과 수집 상태 표시 → 채팅 전환 전략·시험 → 비동기 접수/복구 계약 → 모델 연동. 부하 기준선은 실제 조회 연결부터 측정한다.
- 최종 판단: 구조 방향은 채택 가능하지만 현재 구현을 확장성 검증 완료로 승인할 수 없다. 명세의 중복·차이를 먼저 줄이고 한 번에 하나의 사용자 흐름을 실제로 연결한다.
- 검증 한계: 읽기 전용 코드 검토 및 문서 링크 확인만 수행했다. 새 실행 코드·시험·운영 설정을 변경하지 않았고 문서에 기록한 결함을 해결했다고 주장하지 않는다. 리뷰 기록만 기존 계획 초안에 추가하며 병합·배포하지 않는다.

---

# Review: 종목 브리핑 화면과 API 조회 경계

기준일: 2026-11-15 KST · 저장소: `AnDev77/shockgraph-web`

## 시작 상태와 범위

[제품 방향·배포 계획 #8](https://github.com/AnDev77/shockgraph-web/pull/8)의 첫 개발 작업이다. 기존 홈에서 FOMC 배너와 연구 상태가 종목 정보보다 먼저 보였다. 홈·상세를 종목 선택, 공개 브리핑, 출처 중심으로 재배치했다. SPCX·CAMT의 차트/IR이 있는 [종목 카탈로그 #7](https://github.com/AnDev77/shockgraph-web/pull/7)의 원격 커밋 `eaebd0b`에서 분리했다. 웹 main `f64feb8`, 회원별 관심 저장 #5, 모바일 가입 #6, Java 배포 #21은 별도 변경으로 확인했다. 이번 PR은 #7 위의 UI 한 단계이며 #5·#6·#8의 문서와 코드를 덮어쓰지 않는다.

## 프로젝트 구조 변경

| 담당 | 직접 확인할 파일 | 바뀐 내용 |
|---|---|---|
| 앱 레이아웃 | [InvestmentLayout.tsx](src/app/layouts/InvestmentLayout.tsx), [InvestmentLayout.module.css](src/app/layouts/InvestmentLayout.module.css) | 홈과 상세가 종목 목록·헤더·본문·자료 영역을 공유. 넓은 화면은 3열, 좁은 화면은 상단 종목 선택과 단일 열 |
| 화면 조합 | [HomePage.tsx](src/pages/HomePage.tsx), [AssetPage.tsx](src/pages/AssetPage.tsx), [AppLayout.tsx](src/app/AppLayout.tsx) | 홈은 SPCX 브리핑과 종목 탐색. 상세는 브리핑→기존 차트→공식 자료를 연결. QQQ/SPY만 기존 토론방 연결. 홈에서 상세 차트로 바로 이동하는 앵커 처리 |
| 브리핑 기능 | [BriefingPanel.tsx](src/features/briefing/BriefingPanel.tsx), [BriefingPanel.module.css](src/features/briefing/BriefingPanel.module.css) | 미공개·로딩·준비 중·자료 부족·조회 실패·이전 결과를 구분. 서버가 준비한 요약마다 출처 링크 연결 |
| API 경계 | [api.ts](src/features/briefing/api.ts), [schemas.ts](src/features/briefing/schemas.ts) | 종목·기간별 요청과 Zod 응답 검증. 회원 토큰 없이 공개 자료만 조회 |
| 공통 스타일 | [tokens.css](src/shared/styles/tokens.css) | 배경·테두리·본문색·강조색 토큰의 적용 범위를 새 작업 화면으로 한정. 가입·로그인·채팅 스타일 영향 최소화 |

## 데이터 흐름과 설정

1. 사용자 화면이 카탈로그나 URL로 종목을 선택한다. 계정별 목록을 저장하는 기능은 아직 없어서 이 목록을 **종목 둘러보기**로 표시한다.
2. 프론트 빌드 변수 `VITE_BRIEFING_ENABLED=true`일 때만 TanStack Query가 `GET /api/v1/briefings/{symbol}?window=7d`를 요청한다. API 경로 기본값은 같은 출처의 `/api/v1/briefings`이며 별도 API 호스트는 `VITE_BRIEFING_API_BASE_URL`로 지정한다. 운영 외부 호스트는 HTTPS를 사용한다. 기능 플래그 기본값은 꺼짐이며, 이 경우 요청 없이 미공개 문구만 렌더링한다.
3. 응답은 최상위 JSON이며 `symbol`, `status`를 포함한다. 상태가 `ready`이면 `stance`, `summary`, `bullish_factors`, `bearish_factors`, `change_conditions`, `citations`, `generated_at`, `freshness`도 필수다. 다른 종목의 응답, 존재하지 않는 인용 ID, 중복 출처 ID, HTTPS가 아닌 출처를 거부한다. 문장과 원문의 의미가 맞는지는 AI 백엔드·평가에서 별도로 확인해야 한다.
4. Query 키는 종목과 7일 범위로 분리된다. 요청 취소와 10초 제한을 적용하고, 준비 중·자료 부족·실패 시 읽기 요청만 다시 할 수 있다. 강세·약세는 서버 응답에 근거하며 프론트에서 판단하지 않는다.

계획상 다음 연결은 React → Java 공개 API → 내부 FastAPI 브리핑 API 및 Python worker다. Java는 회원·관심 저장·채팅, Python은 수집·검색·생성·검증을 담당한다. 이번 변경에는 Java·Python 실행 코드, 생성 요청, 운영 API 연결, 회원 데이터 이관이 없다. 회원별 관심 저장·필터, 실제 브리핑 응답과 공개 배포가 다음 인수 범위다.

## 검증 및 한계

- 중간: 홈·상세의 공통 레이아웃을 먼저 분리한 뒤, 공개 전에는 요청하지 않고 서버 응답이 준비된 경우에만 결과를 그리도록 했다. 기존 공시 링크와 차트 링크가 사라지지 않는지 회귀 시험을 갱신했다.
- 완료: 로컬 타입 검사와 ESLint, Vitest 전체 21건, Vite 프로덕션 빌드, HTML 참조 자산 2개, 직접 URL 9개가 통과했다. 출처가 없는 판단 변경 조건과 잘못된 종목·출처 URL을 거부하는 사례를 [스키마 시험](src/features/briefing/schemas.test.ts)에 포함했다.
- [Playwright](e2e/briefing.spec.ts)는 실제 브라우저에 합성 API 응답을 주고 SPCX → CAMT → SPY를 탐색한다. 대기에서 다시 조회해 출처를 열고, 전환 후 다른 종목의 요약이 남지 않는지 확인한다. 모바일에서는 360px 가로 넘침을 검사한다.
- 최초 원격 브라우저 시험에서 요청 횟수로 대기→완료를 전환한 모의 API가 사용자 조작 전에 완료를 반환해 두 브리핑 사례가 실패했다. 요청 수 대신 시험에서 준비 완료 상태를 명시한 후 다시 확인을 눌러 검증하도록 고쳤다.
- 로컬 Chromium은 실행 환경의 소켓 권한 제한으로 페이지 열기 전에 종료됐다. 브라우저 결과는 초안 PR의 Web quality 원격 게이트를 기준으로 확인한다. 합성 시험은 운영 AI·시세·메일·채팅 연결을 검증하지 않는다.
- 운영 사용자·모델 성능·제품 수요는 이 작업으로 검증하지 않았다. 자동 병합 및 운영 전환은 수행하지 않는다.

## 대표 종목과 관심 저장

2026-11-16 KST. 브리핑 화면 초안 #9의 e133f05와 이전 관심 UI #5의 API 계약을 사용했다. 서버는 [Java 초안 #24](https://github.com/AnDev77/doChallenge/pull/24)를 기준으로 한다.

- 변경: CAMT·SPCX·AVGO를 대표 종목 순서로 표시한다. QQQ·SPY는 시장 비교와 기존 토론에서 유지한다. 연결 모드의 React는 Java /api/v1/instruments를 사용하고 브리핑 미지원 종목의 분석 API를 부르지 않는다. 기존 회원의 저장 목록(빈 목록 포함)은 자동 변경하지 않는다. 정적 미리보기에서 저장을 표시하지 않으며, 연결 모드에서 조회 오류를 미리보기로 덮지 않는다.
- 확인: src/features/market/catalog.ts, src/app/layouts/InvestmentLayout.tsx, src/pages/AssetPage.tsx, src/features/watchlist/Watchlist.tsx. 현재 다섯 종목이며 전체 종목 검색이나 영구 식별자 전환은 미구현이다.
- 배포 조건: VITE_INSTRUMENTS_API_BASE_URL에 Java의 /api/v1/instruments 경로, VITE_WATCHLIST_ENABLED=true 및 VITE_WATCHLIST_API_BASE_URL에 같은 Java의 /api/v1/watchlist 경로가 필요하다. VITE_AUTH 설정과 Java 허용 Origin도 일치해야 한다. 공개 브리핑은 서버에 지원 여부가 등록되고 기존 브리핑 플래그가 켜진 경우만 노출된다.
- 검증: 로컬 타입·린트, 테스트 22건, 빌드·정적 자산·직접 URL 10개를 확인했다. 브라우저 시험은 합성 인증/시세 위젯 차단/합성 API로 기존 SPY 목록 유지, AVGO 추가·삭제, 서버 오류, 미지원 시 브리핑 호출 금지를 검증하도록 추가했다. 현행 차트 공급자의 라이브 데이터, 운영 인증, 브라우저와 EC2 종단 연결은 별도 확인이다.
- Learner’s High 후보: 이번 작업은 회원 분리·반복 저장·MySQL 재기동 보존의 사례다. 후속 사례는 비교 가능한 조회 부하 기준선, Python 장애 주입 중 회원·채팅 회귀다. 이번 브라우저의 목록 503 표시만으로 전체 장애 격리를 입증했다고 쓰지 않는다.


## 기능 리뷰의 변경 이유 기록

2026-11-17 KST. 앞으로 프론트엔드 기능을 구현할 때 화면·코드 경로와 구조, 왜 변경했는지, 사용자가 얻는 기능, 이전 상태와 달라진 점, 자동·브라우저 시험과 아직 확인하지 못한 범위를 Review.md에 남기는 규칙을 AGENTS.md에 추가한다. 이번 PR의 변경 파일은 AGENTS.md와 이 Review.md뿐이며 화면 코드나 배포 설정은 바꾸지 않았다. 시작 시 웹 main의 기존 리뷰 규칙을 확인하고, 중간에 Python RAG·Kafka 작업은 웹 화면의 구현 완료로 표현하지 않도록 경계를 유지했으며, 완료 시에는 이 정책을 문서로 기록했다. 실행 코드 시험·브라우저 검증은 이번 문서 변경에서 수행하지 않았고 원격 PR 게이트는 새 커밋에서 확인한다.


## Java RAG 소유권 변경 (2026-11-17)

- 변경 파일·구조: AGENTS.md와 현재 방향·일일 계획·브리핑 구조 문서에서 Java가 수집·RAG·Kafka를 소유하도록 명시했다. 과거 Python 중심 구조는 이력으로 구분한다.
- 이유: 사용자는 Java에서 RAG를 구현하기로 했다. 기존 웹 화면은 Java 공개 GET을 계속 사용하므로 이 단계의 화면 코드 변경은 없다.
- 추가 기능·검증: 문서 지침만 수정했다. 기존 Java 게이트웨이·웹 브리핑 스키마를 확인했다. Java RAG/실 Kafka/LLM·운영 배포는 아직 검증되지 않았다.

# CAMT Java 브리핑 웹 연결 (2026-11-20)

- 시작: 웹 main `b84586b`의 CAMT 패널·API 계약은 존재했으나 `VITE_BRIEFING_ENABLED=true`와 두 API 주소를 각각 설정해야 했다. Java main `e990971`은 승인 조회가 있으나 종목 목록의 CAMT 지원 플래그는 `false`였다. 실제 키·DB·운영 배포는 확인되지 않았다.
- 변경 파일·구조: [브리핑 API](src/features/briefing/api.ts)가 Java 종목 목록 주소에서 같은 호스트의 브리핑 경로를 유도한다. CAMT만 패널을 표시하는 조건은 Java 종목 목록의 `briefing` 값으로 판단한다. `VITE_BRIEFING_ENABLED=false`는 명시적인 중단 설정으로 유지한다. [단위 시험](src/features/briefing/api.test.ts), [브라우저 시험](e2e/briefing.spec.ts), [연결 절차](docs/camt-java-briefing-connection.md), 제품 방향·AGENTS를 수정했다.
- 설계 이유: 공개 여부는 Java의 승인 상태와 목록 계약을 따른다. 기본적으로 기능 플래그를 이중으로 켜야 하는 실수를 줄이고, 목록/브리핑이 다른 서버로 향하는 설정 오류를 줄인다. 브라우저에는 모델 키·DB 비밀을 넘기지 않는다.
- 검증: 원격 check/test/build와 데스크톱·모바일 Playwright를 확인한다. API 단위 시험은 HTTPS 주소 유도와 명시적 중단을, 브라우저 시험은 합성 Java 형식의 CAMT 요약·SEC 링크·판단 보류 표시를 다룬다. 실제 Java HTTP와 실제 SEC/Gemini 응답의 화면 종단 시험·Vercel 배포는 별도 확인이 필요하다.
- 사용자 요청의 오늘 목표: 코드·합성 한 종목 통합 시험은 진행한다. 실제 CAMT 공시를 사용한 모델 생성 및 공개 브라우저 시험은 공급자 키·SEC 식별자·운영 DB/API 호스트가 확보돼야 완료로 판정한다. [Java Review](https://github.com/AnDev77/doChallenge/blob/main/Review.md)에 서버 측 설계·러너스하이·포트폴리오 근거를 별도로 둔다.

## CAMT·SPCX 구조화 인사이트 첫 구현 2026-12-03

- 시작: 원격 main 5b969534, 열린 PR 없음. 기존 AGENTS.md 미커밋 변경은 보존하고 이번 커밋에서 제외한다.
- 변경 구조: features/insights에 스키마·개발 자료·표/설명/근거 컴포넌트를 추가했다. pages/InsightReviewPage와 개발 전용 lazy 경로에서 두 기업을 검토한다. InvestmentLayout의 detailView는 모바일에서 기업 목록 대신 본문을 먼저 보이게 한다. 기존 공개 패널은 그대로 소비할 수 있다.
- 이유: 단일 요약 문단·전역 출처로는 보고 기간·수치·회계 기준·전망을 충분히 설명하기 어렵다. 원값과 표시값·기간·사업부·항목별 근거를 공유할 응답 규격부터 구현했다.
- 추가 기능: 전년 동기 실적 표, 사실/해석/회사 전망/미확인 구분, 근거 선택·원문 링크, 같은 공시의 출처 중복 집계 방지, loading/error/empty/withdrawn 검토 상태.
- 운영 경계: fixture는 사람이 원문을 대조한 화면 검토 자료이며 AI 생성/승인본이 아니다. 생산 빌드에서 dev route와 fixture가 제거되는지 verify-dist로 검사한다. Java 신규 API와 저장 사본·운영 공개는 후속이며 이번 작업을 완성된 제품으로 배포하지 않는다.
- 검증: 로컬 check·Vitest 41개·build·verify:dist·직접 URL 16개 성공. Playwright 데스크톱/모바일 시나리오의 각 assertion·화면 캡처 성공. 최초 브라우저 설치는 실행별 사용자 캐시 경로가 달라 실패했고, 작업 공간 고정 경로에 설치해 해결했다. Windows에서 두 시나리오 이후 서버 정리가 종료되지 않아 러너를 중단했다. 최종 전체 브라우저 회귀·정상 러너 종료는 PR CI에서 별도 확인한다.
- 화면 검토: 데스크톱 CAMT·모바일 SPCX 캡처를 확인했다. 모바일에서 목록이 본문보다 먼저 나오던 문제를 detailView로 수정했다. 가로 넘침 없음 검사를 포함한다.
- 미검증: 운영 생성 실패 원인 회수, 중요 재무 지표/위험 전수 대조, Java 계약 구현·원문 의미 검증, 실 Gemini 새 생성·승인·사용자 공개·Alpaca 두 종목 커버리지·AI 에이전트. Zod 참조 검사 통과를 수치 의미 검증으로 표현하지 않는다.
- 설계·전체 계획: docs/structured-insight-contract.md, docs/camt-spcx-release-plan.md. 실제 프론트 계약과 후속 서버 인수 순서를 기록했다.

## 2026-12-04 승인된 구조화 인사이트 공개 연결

- 시작: 원격 main 5c69c6d, 열린 PR 없음. 기존 AGENTS.md 미커밋 변경 보존/제외. Java #52는 병합·ECR/SSM 배포됐으나 실제 새 Gemini 초안은 검증 거부로 미공개다.
- 변경 구조: features/insights/api와 PublishedInsights가 기존 catalog 호스트의 v2 공개 GET을 사용한다. assets/:symbol/insights/:publicationId 고정 상세와 SavedInsightsPage의 새 구조화 사본 저장을 연결했다. 기존 v1 저장 자료는 별도 키로 보존한다.
- 동작: CAMT/SPCX의 승인된 새 결과가 있으면 수치 표/설명/근거를 표시한다. 목록이 정상적으로 비어 있을 때만 기존 v1 패널 또는 미공개 상태로 돌아간다. 연결/형식 오류를 정상 빈 자료로 숨기지 않는다. VITE_STRUCTURED_INSIGHTS_ENABLED=false로 새 조회를 중단할 수 있다.
- 저장: 이 브라우저에 최대 50개, 2MB 이내로 당시 표시 본문·수치·기간·출처·버전을 보관한다. 같은 버전의 바뀐 본문은 덮어쓰지 않는다. 계정 동기화나 철회 사본의 원격 삭제는 주장하지 않는다. 공개 상태 확인 링크를 제공한다.
- 오류/수정: 기존 dev 표시 문구가 공용 컴포넌트를 통해 생산 bundle에 들어가 verify-dist가 실패했다. DEV 조건을 앞에 두어 공개 build에서 제거했다. 새 저장 자료가 있는데 빈 보관함을 표시하는 문제와 자료 갱신 후 이전 저장 링크가 남는 문제를 수정했다.
- 검증: 로컬 check·단위 45개·build·verify-dist·직접 URL 16개 성공. 최초 전체 브라우저 26개 시나리오의 assertion 성공, 최종 변경 후 신규 desktop/mobile 저장·고정 링크 두 시나리오 성공 및 캡처 확인. Windows 러너 서버 정리는 지연되어 전체 정상 종료는 CI에서 재확인한다. 모의 API 자료는 운영 승인 자료가 아니다.
- 미검증: 실제 운영 승인본의 새 API→웹 인수, 새 Gemini 내용 품질/승인과 SPCX 실자료는 별도다. production fixture 배포나 미승인 본문 공개는 없다. Java actual acceptance와 웹 개발/CI를 분리한다.

## 2026-12-04 계획 대조 누락 보완

- 기준: docs/camt-spcx-release-plan.md의 수치·변화·원문 추적·고정 버전·저장·철회 항목. Java의 G01~G12 대조표와 연결하며 첫 두 실제 콘텐츠 공개와 후속 에이전트 범위를 축소하지 않는다.
- 변경 파일·구조: InsightDocument는 서버 계산 change를 표시하고 숫자/문장 근거를 native dialog로 연다. 모바일 sheet·키보드 Escape·원래 버튼 포커스 복귀를 제공한다. contract는 USD/주·USD/월·계산 입력과 비교 기간·공개 시각을 보존하며 잘못된 계산 참조와 본문이 남은 철회 응답을 거부한다. API는 요청 publicationId와 응답을 대조한다.
- 추가 기능: 주요 표 8행과 추가 지표 펼치기, 새 공개 인사이트/이전 공개 버전 링크. SavedPublicationView는 현재 상태를 조회해 철회 경고를 제공하고 과거 사본은 자동 수정/삭제하지 않는다. 철회된 서버 본문은 저장하지 않는다.
- 검토 자료: 개발 전용 CAMT fixture에 이익/EPS/현금흐름/연간 전망/위험, SPCX에 연결 이익/EPS/누적 현금흐름·분기 자본지출과 누적 취득 현금유출을 보충했다. 원문 대조 숫자를 이용한 사람이 작성한 화면 자료이며 AI 생성·운영 승인 데이터가 아니다. production build에서 제외한다.
- 오류·수정: 기존 browser assertion이 정적 aside를 기대해 새 dialog 전환 뒤 실패했다. modal을 닫고 다른 기업에서 다시 열어 원문이 섞이지 않는 동작으로 검증을 수정했다. fixture 배열 문법 오류는 check에서 발견해 수정했다.
- 검증: 최종 check·단위47·build/dist·직접 경로 및 전체 browser 결과를 확인 후 추가한다. 이전 변경의 26개 assertion은 성공했고 Windows runner의 서버 종료 지연은 별도로 기록한다. API가 fixture/미승인 자료를 실제 공개한다는 뜻이 아니다.
- 미검증: 운영 Java의 실제 새 승인본과 종단 인수·Gemini 품질/사람 승인·배포. 로컬 모의 API와 CI 성공을 해당 완료로 대체하지 않는다. 기존 AGENTS.md 미커밋 변경은 보존·커밋 제외한다.

최종 로컬 기록: check·Vitest47·build·verify-dist·직접 URL16 통과. fixture 확장 뒤 전체 Playwright desktop/mobile 26개 시나리오의 assertion 성공을 insight-plan-web-browser-final.log에서 확인했다. Windows webServer 정리 대기로 러너의 정상 종료는 확인하지 못했으며 CI Linux 결과로 별도 확인한다. 수치·근거 dialog·저장 사본 화면을 시각 확인했고 개발 fixture의 운영 bundle 제외도 통과했다.

## 2026-12-08 뉴스·등락 근거·저장본

[기능 리뷰](docs/reviews/daily-news-insights-review.md): 기존 기업 상세에 Java 승인 Daily만 연결했다. 종가·등락률·거래량과 뉴스/과거 배경/근거 강도·시각·출처를 표시하고 고정 링크·브라우저 사본·철회를 확인한다. 로컬 check/54단위/build/dist와 desktop/mobile30개 통과. 합성 응답의 브라우저 시험과 실제 공개 운영을 구분한다.
