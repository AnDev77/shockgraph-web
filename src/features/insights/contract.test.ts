import { describe, expect, it } from "vitest";
import { parseInsight } from "./contract";
import { reviewInsights } from "./fixtures";

describe("구조화 인사이트의 공개 경계", () => {
  it("두 기업 검토본은 개발용으로만 읽는다", () => {
    for (const symbol of ["CAMT", "SPCX"] as const) {
      expect(
        parseInsight(reviewInsights[symbol], symbol, false).facts.length,
      ).toBeGreaterThan(0);
      expect(() => parseInsight(reviewInsights[symbol], symbol)).toThrow();
    }
  });
  it("fixture 표시만 제거한 검토본도 공개로 받지 않는다", () => {
    expect(() =>
      parseInsight({ ...reviewInsights.CAMT, fixture: false }, "CAMT"),
    ).toThrow();
  });
  it("다른 기업 응답과 철회 응답을 거부한다", () => {
    expect(() => parseInsight(reviewInsights.CAMT, "SPCX", false)).toThrow();
    expect(() =>
      parseInsight(
        { ...reviewInsights.CAMT, fixture: false, status: "WITHDRAWN" },
        "CAMT",
      ),
    ).toThrow();
  });
  it("공개된 구조 응답은 파싱하되 이것을 의미 검증으로 간주하지 않는다", () => {
    expect(
      parseInsight(
        { ...reviewInsights.CAMT, fixture: false, status: "PUBLISHED" },
        "CAMT",
      ).revision,
    ).toBe(1);
  });
  it("없는 수치와 출처를 참조하는 문장을 거부한다", () => {
    const input = structuredClone(reviewInsights.CAMT);
    input.sections[0]!.claims[0]!.factIds.push("absent");
    expect(() => parseInsight(input, "CAMT", false)).toThrow();
    input.sections[0]!.claims[0]!.factIds.pop();
    input.facts[0]!.evidenceIds = ["absent"];
    expect(() => parseInsight(input, "CAMT", false)).toThrow();
  });
  it("GAAP/non-GAAP 또는 사업부가 다른 비교를 거부한다", () => {
    const input = structuredClone(reviewInsights.CAMT);
    input.comparisons[1]!.previousFactId = "adjusted-margin-prior";
    expect(() => parseInsight(input, "CAMT", false)).toThrow();
    const spcx = structuredClone(reviewInsights.SPCX);
    spcx.comparisons[0]!.previousFactId = "space";
    expect(() => parseInsight(spcx, "SPCX", false)).toThrow();
  });
  it("중복 ID·뒤집힌 기간·비정상 값을 거부한다", () => {
    const duplicate = structuredClone(reviewInsights.CAMT);
    duplicate.facts.push(duplicate.facts[0]!);
    expect(() => parseInsight(duplicate, "CAMT", false)).toThrow();
    const inverted = structuredClone(reviewInsights.CAMT);
    inverted.facts[0]!.periodStart = "2027-01-01";
    expect(() => parseInsight(inverted, "CAMT", false)).toThrow();
    const value = structuredClone(reviewInsights.CAMT);
    value.facts[0]!.value = "NaN";
    expect(() => parseInsight(value, "CAMT", false)).toThrow();
  });
  it("SEC 밖의 참조를 거부한다", () => {
    const input = structuredClone(reviewInsights.CAMT);
    input.evidence[0]!.url = "https://example.com/filing";
    expect(() => parseInsight(input, "CAMT", false)).toThrow();
  });
  it("계산된 변화는 같은 행의 두 원자료를 참조해야 한다", () => {
    const input = structuredClone(reviewInsights.CAMT);
    input.comparisons[0]!.change = {
      display: "28.0%",
      value: "28.0",
      operation: "(current-previous)/previous*100; HALF_UP 1 decimal",
      factIds: ["revenue", "revenue-prior"],
    };
    expect(
      parseInsight(input, "CAMT", false).comparisons[0]?.change?.display,
    ).toBe("28.0%");
    input.comparisons[0]!.change!.factIds = ["margin", "margin-prior"];
    expect(() => parseInsight(input, "CAMT", false)).toThrow();
  });
  it("철회 상태는 본문 없는 응답으로만 받는다", () => {
    const input = {
      ...reviewInsights.CAMT,
      fixture: false,
      status: "WITHDRAWN",
      facts: [],
      comparisons: [],
      sections: [],
      withdrawalReason: "비교 기간 재검토",
    };
    expect(parseInsight(input, "CAMT").status).toBe("WITHDRAWN");
  });
});
