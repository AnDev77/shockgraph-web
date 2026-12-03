// Development-only editorial fixtures. These are not model output or approved publications.
import { parseInsight, type Insight } from "./contract";

const camtUrl =
  "https://www.sec.gov/Archives/edgar/data/1109138/000117891326005000/zk2636329.htm";
const spcxUrl =
  "https://www.sec.gov/Archives/edgar/data/1181412/000162828026066880/spcx-20260930.htm";
type Fact = Insight["facts"][number];
function fact(
  id: string,
  metric: string,
  value: string,
  display: string,
  basis: Fact["basis"],
  evidenceId: string,
  options: Partial<Fact> = {},
): Fact {
  return {
    id,
    label: metric,
    metric,
    value,
    display,
    unit: "USD",
    scale: "1000000",
    basis,
    periodStart: "2026-07-01",
    periodEnd: "2026-09-30",
    segment: "CONSOLIDATED",
    kind: "ACTUAL",
    qualifier: "EXACT",
    evidenceIds: [evidenceId],
    ...options,
  };
}
const shared = {
  schemaVersion: 2 as const,
  fixture: true,
  revision: 1,
  status: "REVIEW" as const,
  generatedAt: "2026-12-03T02:00:00Z",
  reportPeriod: {
    label: "2026년 3분기",
    start: "2026-07-01",
    end: "2026-09-30",
  },
};
const camt: Insight = {
  ...shared,
  publicationId: "review-camt-q3-2026",
  symbol: "CAMT",
  company: "캠텍",
  sourceDate: "2026-11-04",
  title: "매출 성장과 수익성, 함께 확인할 때",
  facts: [
    fact("revenue", "revenue", "161.3", "1억 6,130만 달러", "GAAP", "results"),
    fact(
      "revenue-prior",
      "revenue",
      "126.0",
      "1억 2,600만 달러",
      "GAAP",
      "results",
      { periodStart: "2025-07-01", periodEnd: "2025-09-30" },
    ),
    fact("margin", "gross_margin", "50.0", "50.0%", "GAAP", "results", {
      unit: "percent",
      scale: "1",
    }),
    fact("margin-prior", "gross_margin", "50.0", "50.0%", "GAAP", "results", {
      unit: "percent",
      scale: "1",
      periodStart: "2025-07-01",
      periodEnd: "2025-09-30",
    }),
    fact(
      "adjusted-margin",
      "gross_margin",
      "51.1",
      "51.1%",
      "NON_GAAP",
      "adjusted",
      { unit: "percent", scale: "1" },
    ),
    fact(
      "adjusted-margin-prior",
      "gross_margin",
      "51.5",
      "51.5%",
      "NON_GAAP",
      "adjusted",
      {
        unit: "percent",
        scale: "1",
        periodStart: "2025-07-01",
        periodEnd: "2025-09-30",
      },
    ),
    fact(
      "q4-guidance",
      "revenue",
      "180",
      "약 1억 8,000만 달러",
      "GAAP",
      "outlook",
      {
        kind: "GUIDANCE",
        qualifier: "APPROXIMATE",
        periodStart: "2026-10-01",
        periodEnd: "2026-12-31",
      },
    ),
  ],
  comparisons: [
    {
      label: "매출",
      currentFactId: "revenue",
      previousFactId: "revenue-prior",
    },
    {
      label: "매출총이익률 · GAAP",
      currentFactId: "margin",
      previousFactId: "margin-prior",
    },
    {
      label: "매출총이익률 · non-GAAP",
      currentFactId: "adjusted-margin",
      previousFactId: "adjusted-margin-prior",
    },
  ],
  sections: [
    {
      id: "change",
      title: "이번 실적에서 볼 점",
      claims: [
        {
          id: "growth",
          kind: "FACT",
          text: "매출은 전년 동기보다 늘었습니다. 같은 기간 GAAP 매출총이익률은 유지됐고, non-GAAP 매출총이익률은 낮아졌습니다.",
          factIds: [
            "revenue",
            "revenue-prior",
            "margin",
            "margin-prior",
            "adjusted-margin",
            "adjusted-margin-prior",
          ],
          evidenceIds: ["results", "adjusted"],
        },
        {
          id: "context",
          kind: "INTERPRETATION",
          text: "매출 확대와 마진 개선은 함께 일어나지 않았습니다. 매출 성장만으로 수익성까지 개선됐다고 판단하기 어렵습니다.",
          factIds: [
            "margin",
            "margin-prior",
            "adjusted-margin",
            "adjusted-margin-prior",
          ],
          evidenceIds: ["results", "adjusted"],
        },
      ],
    },
    {
      id: "guidance",
      title: "회사가 제시한 전망",
      claims: [
        {
          id: "management",
          kind: "MANAGEMENT_GUIDANCE",
          text: "회사는 다음 분기의 추가 매출 성장을 전망했습니다. 아래 값은 회사가 제시한 전망이며 확정 실적과 구분해 읽어야 합니다.",
          factIds: ["q4-guidance"],
          evidenceIds: ["outlook"],
        },
      ],
    },
    {
      id: "questions",
      title: "다음 확인점",
      claims: [
        {
          id: "pipeline",
          kind: "INTERPRETATION",
          text: "회사는 수주잔고와 영업 파이프라인을 전망의 근거로 제시했습니다. 영업 파이프라인은 확정 수주와 구분해 확인해야 합니다.",
          factIds: [],
          evidenceIds: ["outlook"],
        },
        {
          id: "missing",
          kind: "UNKNOWN",
          text: "이 화면 계약 검토본은 영업이익·EPS·현금흐름과 위험 항목을 아직 전부 포함하지 않았습니다. 공개용 콘텐츠는 해당 항목까지 대조해야 합니다.",
          factIds: [],
          evidenceIds: [],
        },
      ],
    },
  ],
  evidence: [
    {
      id: "results",
      sourceVersionId: "camt-000117891326005000",
      title: "캠텍 3분기 실적 발표",
      url: camtUrl,
      location: "Third Quarter 2026 Financial Results · 매출과 GAAP 매출총이익",
      excerpt:
        "매출은 2026년 3분기 161.3 million USD, 2025년 3분기 126.0 million USD. GAAP 매출총이익률은 두 기간 모두 50.0%. (한국어 대조 메모)",
    },
    {
      id: "adjusted",
      sourceVersionId: "camt-000117891326005000",
      title: "캠텍 3분기 실적 발표",
      url: camtUrl,
      location: "Third Quarter 2026 Financial Results · non-GAAP 매출총이익",
      excerpt:
        "non-GAAP 매출총이익률은 2026년 3분기 51.1%, 2025년 3분기 51.5%. (한국어 대조 메모)",
    },
    {
      id: "outlook",
      sourceVersionId: "camt-000117891326005000",
      title: "캠텍 경영진 전망",
      url: camtUrl,
      location: "CEO comments · fourth quarter outlook",
      excerpt:
        "회사는 2026년 4분기 매출 약 180 million USD를 전망. 수주잔고와 영업 파이프라인을 전망의 근거로 제시. (한국어 대조 메모)",
    },
  ],
};
const spcx: Insight = {
  ...shared,
  publicationId: "review-spcx-q3-2026",
  symbol: "SPCX",
  company: "스페이스X",
  sourceDate: null,
  title: "연결 실적과 Starlink의 성장을 나눠 읽기",
  facts: [
    fact(
      "revenue",
      "revenue",
      "14575",
      "145억 7,500만 달러",
      "GAAP",
      "results",
    ),
    fact(
      "revenue-prior",
      "revenue",
      "5576",
      "55억 7,600만 달러",
      "GAAP",
      "results",
      { periodStart: "2025-07-01", periodEnd: "2025-09-30" },
    ),
    fact("space", "revenue", "1767", "17억 6,700만 달러", "GAAP", "segments", {
      segment: "SPACE",
    }),
    fact(
      "connectivity",
      "revenue",
      "5248",
      "52억 4,800만 달러",
      "GAAP",
      "segments",
      { segment: "CONNECTIVITY" },
    ),
    fact("si", "revenue", "7560", "75억 6,000만 달러", "GAAP", "segments", {
      segment: "SI",
    }),
    fact(
      "subscribers",
      "consumer_service_lines",
      "13.6",
      "1,360만 회선",
      "OPERATIONAL",
      "metrics",
      {
        unit: "service_lines",
        segment: "CONNECTIVITY",
        periodStart: undefined,
      },
    ),
    fact(
      "subscribers-prior",
      "consumer_service_lines",
      "7.2",
      "720만 회선",
      "OPERATIONAL",
      "metrics",
      {
        unit: "service_lines",
        segment: "CONNECTIVITY",
        periodStart: undefined,
        periodEnd: "2025-09-30",
      },
    ),
    fact(
      "arpu",
      "monthly_consumer_arpu",
      "69",
      "월 69달러",
      "OPERATIONAL",
      "metrics",
      { scale: "1", segment: "CONNECTIVITY" },
    ),
    fact(
      "arpu-prior",
      "monthly_consumer_arpu",
      "83",
      "월 83달러",
      "OPERATIONAL",
      "metrics",
      {
        scale: "1",
        segment: "CONNECTIVITY",
        periodStart: "2025-07-01",
        periodEnd: "2025-09-30",
      },
    ),
  ],
  comparisons: [
    {
      label: "연결 매출",
      currentFactId: "revenue",
      previousFactId: "revenue-prior",
    },
    {
      label: "Starlink 소비자 가입 회선 · 기말",
      currentFactId: "subscribers",
      previousFactId: "subscribers-prior",
    },
    {
      label: "Starlink 소비자 ARPU · 월평균",
      currentFactId: "arpu",
      previousFactId: "arpu-prior",
    },
  ],
  sections: [
    {
      id: "change",
      title: "이번 실적에서 볼 점",
      claims: [
        {
          id: "segments-claim",
          kind: "FACT",
          text: "연결 매출에는 Space, Connectivity, SI 사업부가 포함됩니다. 전체 연결 매출을 Starlink만의 매출로 읽으면 사업 구조를 잘못 이해할 수 있습니다.",
          factIds: ["space", "connectivity", "si"],
          evidenceIds: ["segments"],
        },
        {
          id: "metrics-claim",
          kind: "INTERPRETATION",
          text: "Starlink의 소비자 가입 회선은 늘었고 회선당 월평균 매출은 낮아졌습니다. 확장 속도와 회선당 수익화를 함께 확인할 필요가 있습니다. 회선 수는 사람 수와 다릅니다.",
          factIds: ["subscribers", "subscribers-prior", "arpu", "arpu-prior"],
          evidenceIds: ["metrics"],
        },
      ],
    },
    {
      id: "scope",
      title: "비교할 때 주의할 점",
      claims: [
        {
          id: "scope-claim",
          kind: "FACT",
          text: "연결 범위와 인수·합병 영향을 함께 살펴야 합니다. 현금흐름표의 누적 기간도 손익계산서의 분기 기간과 구분해야 합니다.",
          factIds: [],
          evidenceIds: ["scope"],
        },
      ],
    },
    {
      id: "questions",
      title: "아직 확인할 부분",
      claims: [
        {
          id: "missing",
          kind: "UNKNOWN",
          text: "공개용 콘텐츠에는 수익성·투자지출·현금흐름·사업 위험과 회사 전망의 제시 여부를 추가 대조해야 합니다.",
          factIds: [],
          evidenceIds: [],
        },
      ],
    },
  ],
  evidence: [
    {
      id: "results",
      sourceVersionId: "spcx-000162828026066880",
      title: "스페이스X 10-Q",
      url: spcxUrl,
      location: "Consolidated Statements of Operations · p.5",
      excerpt:
        "단위: millions USD. 9월 30일 종료 3개월 매출: 2026년 14,575, 2025년 5,576. (한국어 대조 메모)",
    },
    {
      id: "segments",
      sourceVersionId: "spcx-000162828026066880",
      title: "스페이스X 매출 주석",
      url: spcxUrl,
      location: "Note 3 Revenue · p.12–13",
      excerpt:
        "2026년 3분기 매출(millions USD): Space 1,767 / Connectivity 5,248 / SI 7,560. (한국어 대조 메모)",
    },
    {
      id: "metrics",
      sourceVersionId: "spcx-000162828026066880",
      title: "Starlink 사업 지표",
      url: spcxUrl,
      location: "Key Business Metrics · Connectivity · p.39–40",
      excerpt:
        "소비자 가입 지표는 기말 서비스 회선 수이며 고유 사람 수가 아님. 13.6 million 대 7.2 million. 분기 월평균 ARPU는 69 USD 대 83 USD. (한국어 대조 메모)",
    },
    {
      id: "scope",
      sourceVersionId: "spcx-000162828026066880",
      title: "스페이스X 연결 범위와 현금흐름",
      url: spcxUrl,
      location: "Note 1/2 · p.10–11; Statements of Cash Flows · p.8–9",
      excerpt:
        "인수·합병과 연결 재무제표 범위를 확인. 현금흐름표는 9월 30일 종료 9개월 누적이며 분기 손익과 기간이 다름. (한국어 대조 메모)",
    },
  ],
};
export const reviewInsights = {
  CAMT: parseInsight(camt, "CAMT", false),
  SPCX: parseInsight(spcx, "SPCX", false),
};
