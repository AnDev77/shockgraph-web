import { z } from "zod";

const id = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/);
const day = z.iso.date();
const decimal = z.string().regex(/^-?\d+(\.\d+)?$/);
const evidence = z.object({
  id,
  sourceVersionId: id,
  title: z.string().min(1),
  url: z.url({ protocol: /^https$/ }).refine((value) => {
    const url = new URL(value);
    return (
      url.hostname === "www.sec.gov" &&
      !url.username &&
      !url.password &&
      !url.port
    );
  }),
  location: z.string().min(1),
  excerpt: z.string().min(1).max(2000),
});
const fact = z.object({
  id,
  label: z.string().min(1),
  metric: z.string().min(1),
  value: decimal,
  unit: z.enum([
    "USD",
    "percent",
    "service_lines",
    "USD_PER_SHARE",
    "USD_PER_MONTH",
  ]),
  scale: z.enum(["1", "1000000"]),
  display: z.string().min(1),
  rawValue: z.string().max(200).optional(),
  location: z.string().max(1000).optional(),
  periodStart: day.optional(),
  periodEnd: day,
  basis: z.enum(["GAAP", "NON_GAAP", "OPERATIONAL"]),
  segment: z.string().min(1),
  consolidationScope: z.enum(["CONSOLIDATED", "SEGMENT"]).optional(),
  kind: z.enum(["ACTUAL", "GUIDANCE"]),
  qualifier: z.enum(["EXACT", "APPROXIMATE", "GREATER_THAN"]),
  evidenceIds: z.array(id).min(1),
});
const claim = z
  .object({
    id,
    text: z.string().min(1).max(1500),
    kind: z.enum(["FACT", "INTERPRETATION", "MANAGEMENT_GUIDANCE", "UNKNOWN"]),
    factIds: z.array(id),
    evidenceIds: z.array(id),
  })
  .superRefine((value, ctx) => {
    if (value.kind !== "UNKNOWN" && value.evidenceIds.length === 0)
      ctx.addIssue({ code: "custom", message: "주장에 근거가 필요합니다" });
  });
export const insightSchema = z
  .object({
    schemaVersion: z.literal(2),
    fixture: z.boolean(),
    publicationId: id,
    revision: z.number().int().positive(),
    symbol: z.string().regex(/^[A-Z][A-Z0-9.-]{0,13}$/),
    company: z.string().min(1),
    title: z.string().min(1),
    reportPeriod: z.object({ label: z.string().min(1), start: day, end: day }),
    sourceDate: day.nullable(),
    generatedAt: z.iso.datetime({ offset: true }),
    acceptedAt: z.iso.datetime({ offset: true }).optional(),
    sourceCheckedAt: z.iso.datetime({ offset: true }).optional(),
    approvedAt: z.iso.datetime({ offset: true }).optional(),
    publishedAt: z.iso.datetime({ offset: true }).optional(),
    supersedes: id.optional(),
    withdrawalReason: z.string().max(500).optional(),
    status: z.enum(["PUBLISHED", "REVIEW", "WITHDRAWN"]),
    facts: z.array(fact).max(150),
    comparisons: z
      .array(
        z.object({
          label: z.string().min(1),
          currentFactId: id,
          previousFactId: id.optional(),
          change: z
            .object({
              display: z.string().min(1).max(200),
              value: decimal.optional(),
              operation: z.string().min(1).max(200),
              factIds: z.array(id).length(2),
            })
            .optional(),
        }),
      )
      .max(75),
    sections: z
      .array(
        z.object({
          id,
          title: z.string().min(1),
          claims: z.array(claim).min(1).max(10),
        }),
      )
      .max(10),
    evidence: z.array(evidence).min(1).max(200),
  })
  .superRefine((value, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    for (const list of [
      value.facts,
      value.evidence,
      value.sections,
      value.sections.flatMap((s) => s.claims),
    ])
      if (new Set(list.map((item) => item.id)).size !== list.length)
        fail("ID가 중복됩니다");
    const facts = new Map(value.facts.map((item) => [item.id, item]));
    const sources = new Set(value.evidence.map((item) => item.id));
    if (value.reportPeriod.start > value.reportPeriod.end)
      fail("보고 기간이 잘못됐습니다");
    for (const item of value.facts) {
      if (item.periodStart && item.periodStart > item.periodEnd)
        fail("수치의 기간이 잘못됐습니다");
      if (item.evidenceIds.some((ref) => !sources.has(ref)))
        fail("수치의 출처가 없습니다");
      if (item.kind === "ACTUAL" && item.qualifier !== "EXACT")
        fail("실적 조건이 잘못됐습니다");
    }
    for (const section of value.sections)
      for (const item of section.claims) {
        if (
          item.factIds.some((ref) => !facts.has(ref)) ||
          item.evidenceIds.some((ref) => !sources.has(ref))
        )
          fail("주장 참조가 잘못됐습니다");
      }
    for (const row of value.comparisons) {
      const current = facts.get(row.currentFactId);
      const previous = row.previousFactId
        ? facts.get(row.previousFactId)
        : undefined;
      if (!current || (row.previousFactId && !previous)) {
        fail("비교 참조가 잘못됐습니다");
        continue;
      }
      if (
        previous &&
        (current.metric !== previous.metric ||
          current.unit !== previous.unit ||
          current.scale !== previous.scale ||
          current.basis !== previous.basis ||
          current.segment !== previous.segment ||
          current.kind !== previous.kind)
      )
        fail("비교 기준이 다릅니다");
      const priorYear = (day: string) =>
        `${Number(day.slice(0, 4)) - 1}${day.endsWith("-02-29") ? "-02-28" : day.slice(4)}`;
      if (
        previous &&
        (previous.periodEnd !== priorYear(current.periodEnd) ||
          (current.periodStart
            ? previous.periodStart !== priorYear(current.periodStart)
            : previous.periodStart !== undefined))
      )
        fail("비교 기간이 다릅니다");
      if (
        row.change &&
        (!previous ||
          row.change.factIds[0] !== current.id ||
          row.change.factIds[1] !== previous.id)
      )
        fail("변화 수치의 계산 근거가 다릅니다");
    }
    if (
      value.status === "WITHDRAWN" &&
      (value.facts.length || value.sections.length || value.comparisons.length)
    )
      fail("철회된 응답에 본문이 있습니다");
  });
export type Insight = z.infer<typeof insightSchema>;

/** Client boundary validation is not a financial or semantic verification. */
export function parseInsight(
  input: unknown,
  symbol: string,
  publicResponse = true,
): Insight {
  const result = insightSchema.parse(input);
  if (result.symbol !== symbol) throw new Error("기업이 일치하지 않습니다.");
  if (
    publicResponse &&
    (result.fixture || !["PUBLISHED", "WITHDRAWN"].includes(result.status))
  )
    throw new Error("공개된 인사이트가 아닙니다.");
  return result;
}
