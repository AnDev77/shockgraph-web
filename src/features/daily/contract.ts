import { z } from "zod";

const id = z.string().min(1).max(120);
const stamp = z.iso.datetime();
const source = z.object({
  id,
  kind: z.enum(["NEWS", "FILING"]),
  title: z.string().min(1).max(2000),
  publisher: z.string().min(1).max(120),
  url: z.url({ protocol: /^https$/ }).refine((value) => {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      !url.port &&
      /\.[a-z]{2,63}$/i.test(url.hostname)
    );
  }),
  sourceVersionId: id,
  rawSha256: z.string().regex(/^[a-f0-9]{64}$/),
  publishedAt: stamp,
  fetchedAt: stamp,
  location: z.string().max(1000),
  temporalRole: z.enum(["BACKGROUND", "IN_PRICE_WINDOW", "AFTER_CLOSE"]),
  excerpt: z.string().max(800),
});
const claim = z.object({
  text: z.string().min(1).max(3000),
  kind: z.enum(["FACT", "INTERPRETATION", "UNKNOWN"]),
  linkStrength: z.enum(["NONE", "POSSIBLE", "REPORTED", "INSUFFICIENT"]),
  factIds: z.array(id).max(1000),
  evidenceIds: z.array(id).max(1000),
  quotes: z
    .array(z.object({ evidenceId: id, text: z.string().min(12).max(800) }))
    .max(6),
});
export const dailyPublicationSchema = z
  .object({
    publicationId: z.uuid(),
    revision: z.number().int().positive(),
    contentSha256: z.string().regex(/^[a-f0-9]{64}$/),
    status: z.literal("PUBLISHED"),
    approvedAt: stamp,
    payload: z.object({
      schemaVersion: z.literal(1),
      fixture: z.literal(false),
      symbol: z.enum(["CAMT", "SPCX", "AVGO", "QQQ", "SPY"]),
      sessionDate: z.iso.date(),
      asOf: stamp,
      generatedAt: stamp,
      title: z.string().min(1).max(150),
      dataStatus: z.enum([
        "READY",
        "PARTIAL",
        "NO_NEW_INFORMATION",
        "UNAVAILABLE",
      ]),
      priceBasis: z.literal("ALPACA_1DAY_CLOSE"),
      volumeBasis: z.literal("ALPACA_1DAY_VOLUME_INCLUDES_EXTENDED_HOURS"),
      market: z.object({
        close: z.number().nullable(),
        previousClose: z.number().nullable(),
        returnPct: z.number().nullable(),
        volumeRatio20d: z.number().nullable(),
        direction: z.enum(["UP", "DOWN", "FLAT", "UNKNOWN"]),
        status: z.enum(["READY", "PARTIAL", "UNAVAILABLE"]),
        feed: z.enum(["sip", "iex"]).nullable(),
        adjustment: z.enum(["raw", "split", "all"]).nullable(),
        findings: z.array(z.string()).max(20),
        windowStart: stamp.nullable(),
        windowEnd: stamp.nullable(),
      }),
      evidence: z.array(source).max(30),
      numberCatalog: z
        .array(
          z.object({
            id,
            kind: z.enum(["SOURCE_NUMBER", "MARKET_FACT"]),
            value: z.string(),
            unit: z.string(),
            scale: z.literal("1"),
            display: z.string(),
            evidenceId: id,
            sourceSpan: z.string(),
          }),
        )
        .max(1000),
      sections: z
        .array(
          z.object({
            id: z.enum([
              "news",
              "priceContext",
              "background",
              "risks",
              "unknowns",
            ]),
            claims: z.array(claim).max(6),
          }),
        )
        .length(5),
      provenance: z.object({
        inputSha256: z.string().regex(/^[a-f0-9]{64}$/),
        generationSha256: z.string().regex(/^[a-f0-9]{64}$/),
        policyVersion: z.string(),
        modelVersion: z.string(),
        sourcePolicyReference: z.string().min(1),
        searchIndex: z.string(),
        searchManifestSha256: z.string().regex(/^[a-f0-9]{64}$/),
      }),
    }),
  })
  .superRefine((value, ctx) => {
    const p = value.payload;
    const expected = [
      "news",
      "priceContext",
      "background",
      "risks",
      "unknowns",
    ];
    const sources = new Map(p.evidence.map((e) => [e.id, e]));
    const facts = new Map(p.numberCatalog.map((f) => [f.id, f]));
    for (const field of [
      "close",
      "previousClose",
      "returnPct",
      "volumeRatio20d",
    ] as const)
      if (p.market[field] !== null && facts.get(field)?.kind !== "MARKET_FACT")
        ctx.addIssue({
          code: "custom",
          message: "시세 표시의 원본 수치가 없습니다.",
        });
    if (
      sources.size !== p.evidence.length ||
      facts.size !== p.numberCatalog.length ||
      p.sections.some((s, i) => s.id !== expected[i])
    )
      ctx.addIssue({
        code: "custom",
        message: "중복된 출처 또는 잘못된 섹션입니다.",
      });
    for (const section of p.sections)
      for (const c of section.claims) {
        if (
          c.text.includes("{{") ||
          c.factIds.some((f) => !facts.has(f)) ||
          c.evidenceIds.some(
            (e) =>
              !sources.has(e) &&
              !["m-current", "m-previous", "m-calculation"].includes(e),
          )
        )
          ctx.addIssue({
            code: "custom",
            message: "숫자·출처 연결을 확인하지 못했어요.",
          });
        if (
          c.kind !== "UNKNOWN" &&
          (c.quotes.length === 0 || !c.evidenceIds.some((e) => sources.has(e)))
        )
          ctx.addIssue({
            code: "custom",
            message: "확인된 원문 근거가 필요합니다.",
          });
        if (
          section.id === "priceContext" &&
          c.evidenceIds.some(
            (id) => sources.get(id)?.temporalRole === "AFTER_CLOSE",
          )
        )
          ctx.addIssue({
            code: "custom",
            message: "장후 소식은 정규장 등락의 근거가 될 수 없어요.",
          });
      }
    for (const e of p.evidence)
      if (
        Date.parse(e.publishedAt) > Date.parse(p.asOf) ||
        Date.parse(e.fetchedAt) > Date.parse(p.asOf)
      )
        ctx.addIssue({ code: "custom", message: "기준 시점 이후 자료입니다." });
  });
export type DailyPublication = z.infer<typeof dailyPublicationSchema>;
const responseSchema = z.object({
  schemaVersion: z.literal(1),
  symbol: z.string(),
  status: z.enum([
    "READY",
    "PARTIAL",
    "STALE",
    "NO_NEW_INFORMATION",
    "UNAVAILABLE",
  ]),
  reason: z.string().optional(),
  sessionDate: z.iso.date().optional(),
  stale: z.boolean().optional(),
  briefing: dailyPublicationSchema.nullable(),
});
export function parseDaily(value: unknown, symbol: string) {
  const result = responseSchema.parse(value);
  if (
    result.symbol !== symbol ||
    (result.briefing && result.briefing.payload.symbol !== symbol) ||
    (result.briefing &&
      result.sessionDate !== result.briefing.payload.sessionDate)
  )
    throw new Error("기업 또는 거래일이 일치하지 않습니다.");
  if (!result.briefing && result.status !== "UNAVAILABLE")
    throw new Error("공개본 없는 응답 상태입니다.");
  return result;
}
