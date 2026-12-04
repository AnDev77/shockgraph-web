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
// Full P0 review examples. Source-audited figures, authored explanations; never model output or production data.
const prior = { periodStart: "2025-07-01", periodEnd: "2025-09-30" };
for (const [
  id,
  metric,
  current,
  previous,
  display,
  previousDisplay,
  accounting,
] of [
  [
    "op",
    "operating_income",
    "39.8",
    "31.8",
    "3,980만 달러",
    "3,180만 달러",
    "GAAP",
  ],
  [
    "adjusted-op",
    "operating_income",
    "47.5",
    "37.6",
    "4,750만 달러",
    "3,760만 달러",
    "NON_GAAP",
  ],
  [
    "net",
    "net_income",
    "42.8",
    "-53.2",
    "4,280만 달러",
    "-5,320만 달러",
    "GAAP",
  ],
  [
    "adjusted-net",
    "net_income",
    "50.3",
    "40.9",
    "5,030만 달러",
    "4,090만 달러",
    "NON_GAAP",
  ],
] as const) {
  camt.facts.push(
    fact(id, metric, current, display, accounting, "profit"),
    fact(
      `${id}-prior`,
      metric,
      previous,
      previousDisplay,
      accounting,
      "profit",
      prior,
    ),
  );
  camt.comparisons.push({
    label: metric === "operating_income" ? "영업이익" : "순이익",
    currentFactId: id,
    previousFactId: `${id}-prior`,
  });
}
for (const [id, current, previous, accounting] of [
  ["eps", "0.84", "-1.16", "GAAP"],
  ["adjusted-eps", "0.99", "0.82", "NON_GAAP"],
] as const) {
  camt.facts.push(
    fact(
      id,
      "eps_diluted",
      current,
      `${current} 달러/주`,
      accounting,
      "profit",
      { unit: "USD_PER_SHARE", scale: "1" },
    ),
    fact(
      `${id}-prior`,
      "eps_diluted",
      previous,
      `${previous} 달러/주`,
      accounting,
      "profit",
      { ...prior, unit: "USD_PER_SHARE", scale: "1" },
    ),
  );
  camt.comparisons.push({
    label: "희석 주당순이익",
    currentFactId: id,
    previousFactId: `${id}-prior`,
  });
}
camt.facts.push(
  fact("cash", "operating_cash_flow", "71.1", "7,110만 달러", "GAAP", "profit"),
);
camt.comparisons.push({ label: "영업현금흐름", currentFactId: "cash" });
camt.facts.push(
  fact(
    "annual-guidance",
    "revenue",
    "595",
    "약 5억 9,500만 달러",
    "GAAP",
    "outlook",
    {
      kind: "GUIDANCE",
      qualifier: "APPROXIMATE",
      periodStart: "2026-01-01",
      periodEnd: "2026-12-31",
    },
  ),
  fact(
    "next-year-guidance",
    "revenue",
    "800",
    "8억 달러 초과",
    "GAAP",
    "outlook",
    {
      kind: "GUIDANCE",
      qualifier: "GREATER_THAN",
      periodStart: "2027-01-01",
      periodEnd: "2027-12-31",
    },
  ),
);
camt.comparisons[0]!.change = {
  display: "28.0%",
  value: "28.0",
  operation: "(current-previous)/previous*100; HALF_UP 1 decimal",
  factIds: ["revenue", "revenue-prior"],
};
camt.comparisons[1]!.change = {
  display: "0.0%p",
  value: "0.0",
  operation: "PERCENTAGE_POINT_DIFFERENCE",
  factIds: ["margin", "margin-prior"],
};
camt.comparisons[2]!.change = {
  display: "-0.4%p",
  value: "-0.4",
  operation: "PERCENTAGE_POINT_DIFFERENCE",
  factIds: ["adjusted-margin", "adjusted-margin-prior"],
};
camt.sections[0]!.claims.push({
  id: "profit-cash",
  kind: "FACT",
  text: "GAAP 영업이익은 3,980만 달러, 순이익은 4,280만 달러입니다. 전년 순손실에서 흑자로 전환했으며 희석 주당순이익은 0.84달러입니다. 분기 영업현금흐름은 7,110만 달러입니다.",
  factIds: ["op", "op-prior", "net", "net-prior", "eps", "eps-prior", "cash"],
  evidenceIds: ["profit"],
});
camt.sections[1]!.claims[0]!.text =
  "회사는 2026년 4분기 매출 약 1억 8,000만 달러, 연간 약 5억 9,500만 달러, 2027년 매출 8억 달러 초과를 전망했습니다. 모두 회사가 제시한 전망이며 확정 실적과 구분합니다.";
camt.sections[1]!.claims[0]!.factIds.push(
  "annual-guidance",
  "next-year-guidance",
);
camt.sections[2]!.claims[1] = {
  id: "risks",
  kind: "FACT",
  text: "회사는 중동 분쟁, 공급망·해운 차질, 무역 규제와 환율 변동을 위험 요인으로 제시했습니다. 발표 수치는 잠정 미감사 결과입니다.",
  factIds: [],
  evidenceIds: ["risk"],
};
camt.evidence.push(
  {
    id: "profit",
    sourceVersionId: camt.evidence[0]!.sourceVersionId,
    title: "캠텍 이익과 현금흐름",
    url: camtUrl,
    location:
      "Third Quarter Financial Results / net income, diluted EPS, operating cash flow",
    excerpt:
      "GAAP 영업이익 39.8m/31.8m, 순이익 42.8m/-53.2m, 희석 EPS 0.84/-1.16 USD. non-GAAP 순이익 50.3m/40.9m, EPS 0.99/0.82 USD. 당분기 영업현금흐름 71.1m USD. (한국어 대조 메모)",
  },
  {
    id: "risk",
    sourceVersionId: camt.evidence[0]!.sourceVersionId,
    title: "캠텍 위험과 공시 조건",
    url: camtUrl,
    location: "Forward-looking statements / preliminary unaudited results",
    excerpt:
      "중동 분쟁·해운과 공급망·수출입 규제·환율 위험. 잠정 미감사 실적이라는 조건을 확인한다. (한국어 대조 메모)",
  },
);
for (const [id, metric, current, previous, display, oldDisplay] of [
  [
    "op",
    "operating_income",
    "2791",
    "-273",
    "27억 9,100만 달러",
    "-2억 7,300만 달러",
  ],
  [
    "net",
    "net_income",
    "4404",
    "-1054",
    "44억 400만 달러",
    "-10억 5,400만 달러",
  ],
] as const) {
  spcx.facts.push(
    fact(id, metric, current, display, "GAAP", "results"),
    fact(`${id}-prior`, metric, previous, oldDisplay, "GAAP", "results", prior),
  );
  spcx.comparisons.push({
    label: metric === "operating_income" ? "연결 영업이익" : "연결 순이익",
    currentFactId: id,
    previousFactId: `${id}-prior`,
    change: {
      display: "흑자 전환",
      operation: "LOSS_TO_PROFIT",
      factIds: [id, `${id}-prior`],
    },
  });
}
spcx.facts.push(
  fact(
    "cash",
    "operating_cash_flow",
    "13097",
    "130억 9,700만 달러",
    "GAAP",
    "cash",
    { periodStart: "2026-01-01" },
  ),
  fact(
    "cash-prior",
    "operating_cash_flow",
    "4120",
    "41억 2,000만 달러",
    "GAAP",
    "cash",
    { periodStart: "2025-01-01", periodEnd: "2025-09-30" },
  ),
  fact(
    "ppe-cash",
    "ppe_cash_outflow",
    "-48069",
    "-480억 6,900만 달러",
    "GAAP",
    "cash",
    { periodStart: "2026-01-01" },
  ),
  fact(
    "capex",
    "capital_expenditure",
    "19593",
    "195억 9,300만 달러",
    "GAAP",
    "capex",
  ),
);
spcx.comparisons.push(
  {
    label: "영업현금흐름 · 9개월 누적",
    currentFactId: "cash",
    previousFactId: "cash-prior",
  },
  { label: "유형자산 취득 현금유출 · 9개월 누적", currentFactId: "ppe-cash" },
  { label: "회사 보고 자본지출 · 분기", currentFactId: "capex" },
);
spcx.sections[0]!.claims.push({
  id: "profit-cash",
  kind: "FACT",
  text: "분기 연결 영업이익은 27억 9,100만 달러, 순이익은 44억 400만 달러로 전년 손실에서 흑자로 전환했습니다. 영업현금흐름 130억 9,700만 달러는 9개월 누적이므로 분기 실적과 구분합니다.",
  factIds: ["op", "op-prior", "net", "net-prior", "cash", "cash-prior"],
  evidenceIds: ["results", "cash"],
});
spcx.sections[1]!.claims.push({
  id: "investment-basis",
  kind: "FACT",
  text: "분기 회사 보고 자본지출 195억 9,300만 달러와 9개월 유형자산 취득 현금유출 480억 6,900만 달러는 기간과 측정 기준이 서로 다른 지표입니다.",
  factIds: ["capex", "ppe-cash"],
  evidenceIds: ["capex", "cash"],
});
spcx.sections[2]!.claims[0]!.text =
  "이 화면의 수치 예시는 회사의 향후 실적 전망을 확정하지 않습니다. 공개용 실제 초안은 사업 위험과 경영진 발언의 근거를 별도로 검토해야 합니다.";
spcx.evidence.push(
  {
    id: "cash",
    sourceVersionId: spcx.evidence[0]!.sourceVersionId,
    title: "스페이스X 현금흐름",
    url: spcxUrl,
    location:
      "Consolidated Statements of Cash Flows / nine months ended September 30",
    excerpt:
      "2026/2025년 9개월 영업현금흐름 13,097m/4,120m USD. 2026년 유형자산 취득 현금유출 48,069m USD. (한국어 대조 메모)",
  },
  {
    id: "capex",
    sourceVersionId: spcx.evidence[0]!.sourceVersionId,
    title: "스페이스X 회사 보고 자본지출",
    url: spcxUrl,
    location:
      "Reportable Segment Information / three months ended September 30 / Capital expenditures",
    excerpt:
      "분기 사업부별 회사 보고 자본지출 합계 19,593m USD. 현금흐름표의 누적 현금 지출과 동일한 지표로 간주하지 않는다. (한국어 대조 메모)",
  },
);
camt.evidence.find((e) => e.id === "outlook")!.location =
  "Forward-Looking Expectations / quarterly and annual management outlook";
camt.evidence.find((e) => e.id === "outlook")!.excerpt =
  "2026년 4분기 약 180m, 연간 약 595m, 2027년 800m USD 초과 매출 전망. 수주잔고와 영업 파이프라인은 서로 구분한다. (한국어 대조 메모)";
spcx.evidence[0]!.excerpt =
  "2026/2025년 분기 매출 14,575m/5,576m, 영업이익 2,791m/-273m, 순이익 4,404m/-1,054m USD. 희석 EPS 0.35/-0.36 USD. (한국어 대조 메모)";
spcx.facts.push(
  fact("eps", "eps_diluted", "0.35", "0.35 달러/주", "GAAP", "results", {
    unit: "USD_PER_SHARE",
    scale: "1",
  }),
  fact(
    "eps-prior",
    "eps_diluted",
    "-0.36",
    "-0.36 달러/주",
    "GAAP",
    "results",
    { ...prior, unit: "USD_PER_SHARE", scale: "1" },
  ),
);
spcx.comparisons.push({
  label: "희석 주당순이익",
  currentFactId: "eps",
  previousFactId: "eps-prior",
});
export const reviewInsights = {
  CAMT: parseInsight(camt, "CAMT", false),
  SPCX: parseInsight(spcx, "SPCX", false),
};
