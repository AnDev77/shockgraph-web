# 기업 인사이트 화면과 Java 응답 계약 v2 초안

2026-12-03. 첫 작업 카드: CAMT·SPCX의 근거 대조표, 구조화 상세 화면, API 계약 확정.
아직 Java의 신규 API가 구현된 계약은 아니다. 첫 변경은 실제 공시를 사람이 대조한 개발용 fixture와 재사용할 표시 컴포넌트다.

## 첫 구현과 확인 경로

`npm run e2e:serve` 후 `/dev/insights/CAMT`, `/dev/insights/SPCX`에서 확인한다.
`?state=loading|error|empty|withdrawn`으로 실패·미공개·철회 상태를 확인한다.
개발 전용 lazy import로 연결하며 프로덕션에는 경로·fixture가 포함되지 않는다. `verify:dist`가 이를 검사한다.
기존 공개 API·화면은 이번 PR에서 새 계약으로 전환하지 않는다. 공개 승인/생성 이력을 fixture로 위장하지 않는다.

## 공유 스키마

정확한 필드 정의는 `src/features/insights/contract.ts`, 예시는 `fixtures.ts`에 있다.

| 필드 | 의미 |
|---|---|
| schemaVersion, publicationId, revision | 계약 버전과 고정 콘텐츠 식별 |
| fixture, status | 개발 자료 여부, 검토/공개/철회 상태 |
| reportPeriod, sourceDate, generatedAt | 보고 기간, 확인된 발표일, 작성 시각. 발표일 미대조 시 null |
| facts | 원값 decimal string, unit, scale, 서버 표시값, 기간, 회계 기준, 사업부, 실적/전망, 조건, 근거 IDs |
| comparisons | 동일 metric·unit·scale·basis·segment·kind의 현재/비교 fact 참조 |
| sections/claims | 사실·해석·회사 전망·미확인의 구분과 fact/evidence 참조 |
| evidence | 원문 버전, HTTPS SEC URL, 절/표 위치와 발췌 또는 대조 메모 |

클라이언트는 표시 금액·증감률을 계산하지 않는다. Java가 값·배율·반올림·표시값의 일치와 비교 기간을 검증해야 한다.
현재 Zod는 타입·ID 중복·없는 참조·기간 역전·일부 비교 기준 불일치·개발/미승인 공개 응답을 거부한다.
원문이 실제로 주장을 뒷받침하는지, 단위 변환과 번역이 옳은지, 비교 기간 길이와 연결 범위가 같은지는 서버·내용 검토 책임이다.
통과한 JSON을 수치 의미 검증 완료로 표현하지 않는다. 공개 응답 파싱은 기본적으로 fixture와 REVIEW/WITHDRAWN을 거부한다.

새 Java 목록/고정 상세 API는 `/api/v2/instruments/{symbol}/insights`, `/api/v2/insights/{publicationId}`를 제안한다.
공개 API는 승인한 정확한 revision만 내보내며 보고서 날짜 경과로 고정 상세를 삭제하지 않는다.
기존 v1의 7/30일 최근 소식 계약은 유지한다. 최종 엔드포인트·날짜·공개 메타데이터는 Java 구현 PR에서 확정한다.

## 두 기업의 근거 대조표

아래 값은 운영 모델 출력이 아닌 화면 계약 대조 자료다. 공개용 수치의 전체 집합이 아니다.

| 기업 | 항목 | 이번 기간 | 전년 동기 | 원문 위치 |
|---|---|---|---|---|
| CAMT | 매출, million USD | 161.3 | 126.0 | Third Quarter 2026 Financial Results |
| CAMT | GAAP 매출총이익률 | 50.0% | 50.0% | 같은 절 |
| CAMT | non-GAAP 매출총이익률 | 51.1% | 51.5% | 같은 절 |
| CAMT | 다음 분기 회사 매출 전망 | 약 180 million USD | 해당 없음 | CEO comments |
| SPCX | 연결 매출, million USD | 14,575 | 5,576 | Statements of Operations p.5 |
| SPCX | 사업부 매출, million USD | Space 1,767 / Connectivity 5,248 / SI 7,560 | 이번 화면 비교 제외 | Note 3 p.12–13 |
| SPCX | Starlink 소비자 가입 회선, million | 13.6 | 7.2 | Key Business Metrics p.39–40 |
| SPCX | 소비자 월 ARPU, USD | 69 | 83 | 같은 절 |

보고 기간은 2026-07-01~09-30와 전년 동기이며 회선은 각 기말 기준이다. 전망은 2026년 4분기다.
SPCX 자료 발표일은 아직 대조하지 않아 null이다. generatedAt은 개발 예시 시각이다.
동일 공시의 여러 근거를 ‘원문 여러 개’로 세지 않는다. 회선 수와 사람 수, 9개월 현금흐름과 분기 손익, 회사 전망과 확정 실적을 구분한다.

- [CAMT SEC 원문](https://www.sec.gov/Archives/edgar/data/1109138/000117891326005000/zk2636329.htm)
- [SPCX SEC 원문](https://www.sec.gov/Archives/edgar/data/1181412/000162828026066880/spcx-20260930.htm)

## 다음 구현

1. 두 기업의 영업이익·EPS·현금흐름·구체 위험·전망 제시 여부와 중요 누락 항목을 대조한다.
2. Java 표/iXBRL 문맥 보존과 fact 추출·검증을 구현하고 CAMT 첨부·SPCX 긴 10-Q를 검증한다.
3. 기업별 검색 스냅샷과 구조화 Gemini 생성·내용 해시 승인을 연결한다. 직전 운영 생성 실패도 원인을 회수해 재현한다.
4. 같은 계약으로 공개 API·고정 URL·저장 사본을 연결한 뒤 실제 검토본을 공개한다.
5. AI 에이전트는 검증된 공시/facts·기존 Alpaca 수집을 읽는 도구로 확장한다. 현재 TLT/SPY 수집을 CAMT/SPCX 지원 완료로 간주하지 않는다.

로컬 구현 → check/test/build·브라우저 → push·PR·CI → 검증된 산출물 배포 순서를 따른다.
이 개발용 화면만으로 첫 사용자 공개나 에이전트 완료를 선언하지 않는다.

## 공개 조회 연결 2026-12-04

새 웹 연결은 기존 VITE_INSTRUMENTS_API_BASE_URL의 호스트에서 v2를 유도한다. CAMT/SPCX 목록이 []면 legacy 패널/미공개 상태, HTTP/스키마 오류는 오류 상태다. fixture 또는 미승인 응답은 파서에서 거부한다. 고정 경로는 /assets/:symbol/insights/:publicationId이며 브라우저 사본은 별도 v2 저장 키로 버전·본문·수치·출처를 보관한다. 기존 v1 저장 사본은 유지한다. VITE_STRUCTURED_INSIGHTS_ENABLED=false는 중단 설정이다. 실제 운영 새 승인본 인수는 아직 미완료다.

## 계획 대조 보완 계약

Java가 value/period/계산 참조를 완성한 text를 반환한다. 브라우저는 금융 산술을 다시 수행하지 않는다. unit은 USD/percent/service_lines 외에 USD_PER_SHARE와 USD_PER_MONTH를 구분한다. comparisons.change의 display/value/operation/factIds는 서버 계산 결과와 수식·반올림을 전달하며 같은 비교 행의 두 입력을 참조해야 한다. 회계 기준·사업부·실적/전망뿐 아니라 실제 전년 같은 기간인지도 확인한다.

facts 최대150·comparisons 최대75·evidence 최대200은 이 계약의 유한한 전송 예산이다. 수치 근거와 검색 근거는 각각 정확한 위치/발췌를 제공하고 독립 원문 수는 sourceVersionId로 중복 제거한다. 주요 8개 행 다음 지표는 펼쳐 볼 수 있으며 저장 사본에는 전체 자료를 보존한다.

acceptedAt/sourceCheckedAt/approvedAt/publishedAt와 supersedes는 선택 필드로 이전 승인본 읽기 호환을 유지한다. 서버의 WITHDRAWN 응답은 facts/comparisons/sections가 비어 있어야 하고 저장할 수 없다. 저장 화면은 해당 고정 ID의 상태를 재조회해 철회를 경고하되 로컬 당시 사본을 자동으로 덮어쓰거나 삭제하지 않는다. 상태 확인 실패/404를 정상 공개나 철회로 단정하지 않는다.
