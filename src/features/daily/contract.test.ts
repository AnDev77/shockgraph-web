import { expect, it } from "vitest";
import { dailyPublicationSchema, parseDaily } from "./contract";
import { dailyFixture } from "./test-fixture";

it("실제 수치와 출처를 유지하고 미세초·나노초의 같은 기준 시각을 비교한다", () => {
  const result = parseDaily(
    {
      schemaVersion: 1,
      symbol: "CAMT",
      sessionDate: "2026-10-29",
      status: "READY",
      briefing: dailyFixture,
    },
    "CAMT",
  );
  expect(result.briefing?.payload.market.returnPct).toBe(10);
  expect(result.briefing?.payload.market.volumeRatio20d).toBe(2);
});
it("미승인·시험 자료·다른 기업·잘못된 수치 참조를 거부한다", () => {
  for (const value of [
    { ...dailyFixture, status: "REVIEW" },
    { ...dailyFixture, payload: { ...dailyFixture.payload, fixture: true } },
  ])
    expect(() => dailyPublicationSchema.parse(value)).toThrow();
  expect(() =>
    parseDaily(
      {
        schemaVersion: 1,
        symbol: "CAMT",
        sessionDate: "2026-10-29",
        status: "READY",
        briefing: dailyFixture,
      },
      "SPCX",
    ),
  ).toThrow();
  const copy = structuredClone(dailyFixture);
  copy.payload.sections[1]!.claims[0]!.factIds = ["invented-fact"];
  expect(() => dailyPublicationSchema.parse(copy)).toThrow();
});
it("장후 기사와 이전 정규장 움직임의 연결을 거부하고 신규 승인본 없음은 정상 처리한다", () => {
  const copy = structuredClone(dailyFixture);
  copy.payload.evidence[0]!.temporalRole = "AFTER_CLOSE";
  expect(() => dailyPublicationSchema.parse(copy)).toThrow();
  expect(
    parseDaily(
      {
        schemaVersion: 1,
        symbol: "CAMT",
        status: "UNAVAILABLE",
        briefing: null,
      },
      "CAMT",
    ).briefing,
  ).toBeNull();
});
