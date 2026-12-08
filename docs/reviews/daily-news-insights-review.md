# 기업 상세의 뉴스·등락 근거·보관함 연결

2026-12-08 KST. Java의 저장된 승인 Daily 응답만 읽는다. 사용자 요청의 왼쪽 메뉴·기업 목록·상세 안 인사이트/채팅은 유지하고 차트나 별도 채팅 메뉴를 복원하지 않았다.

## 구조와 사용자 동선

`src/features/daily`는 공개 계약/읽기 API/뉴스 문서/보관함을 소유한다. `AssetContent`에서 공시와 뉴스·가격 맥락을 구분하고 고정 공개본 `/assets/:symbol/daily/:publicationId`, 브라우저 저장본 `/saved/daily/:id`를 연결한다. 기존 `/saved` 목록에 공시와 뉴스 사본을 함께 보여 준다. 계정별 서버 저장 기능으로 표현하지 않는다.

서버가 계산한 종가·등락률·이전20거래일 거래량 배수를 `numberCatalog.display`로 표시하며 브라우저에서 금융 수치를 다시 계산하지 않는다. 새 뉴스/과거 배경/장후 소식, 보도된 설명/가능한 배경/근거 부족, ET/KST 자료·검토 시각을 표시한다. 출처 링크와 인용 발췌를 열어 확인할 수 있다. API는 기존 Java base URL, 쿠키 없는 공개 GET만 사용한다.

출처 URL·해시·시점·승인 상태·fixture=false·다섯 섹션을 Zod로 검사한다. loading/PARTIAL/STALE/NO_NEW_INFORMATION/UNAVAILABLE/오류를 구분하고 오류나 빈 결과를 가짜 뉴스로 채우지 않는다. 저장 사본은 고정 revision/hash를 보존하고 현재 공개본이 철회됐는지 재조회한다. `저장 당시 검토본`과 철회 경고를 보여 주며 사본에서 다시 저장하는 중복 버튼은 숨긴다.

## 검증·오류·한계

로컬 `npm run check`, `npm test` 54개, `npm run build`, `npm run verify:dist` 통과. Playwright 실제 브라우저 desktop/mobile 전체30개 통과(1.2분), 최신 두 화면 캡처를 시각 검토했다. 공개 빌드에 개발 fixture가 포함되지 않음을 검사했다. 번들519kB 경고는 남아 있으며 성능 개선을 주장하지 않는다.

최초 시험에서는 Vite 종료가 도구 실행 권한 때문에 지연돼 해당 작업 PID만 정리했다. 실행 환경을 바로잡은 재실행은 정상 종료했다. 실제 운영 URL·Alpaca/Gemini 승인본 인수·Vercel 배포는 로컬 합성 응답 시험과 구분한다. 원격 CI 결과와 실제 Java 출력 계약 검증은 실행 기록에 별도 남긴다.

## 후속 설계 연결

사용자 제공 12/8 뉴스 수집 명세의 checkpoint/영속 index job·READY 상태는 Java 후속 범위다. 이번 UI 구현을 증분 수집 완료로 표현하지 않는다. 추후 수집/검색 상태가 API로 노출되면 이 기능에 연결하고 기존 고정 공개본/저장본 계약을 유지한다.

교차 검증: 실제 Java parser→계산→초안 검증→승인→공개 직렬화의 합성 JSON을 실제 웹 parseDaily/Zod에 입력해 READY·5섹션 통과를 확인했다. 실제 Alpaca/Gemini/운영 인수가 아니다.
