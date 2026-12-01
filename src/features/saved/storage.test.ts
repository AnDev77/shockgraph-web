import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { saveInsight, removeInsight } from "./storage";
import { parseBriefing } from "../briefing/schemas";
const make = (text: string) => {
  const result = parseBriefing(
    {
      symbol: "CAMT",
      status: "ready",
      stance: "withheld",
      summary: [{ text, citation_ids: ["c"] }],
      bullish_factors: [],
      bearish_factors: [],
      change_conditions: [],
      citations: [
        {
          id: "c",
          title: "원문",
          url: "https://example.invalid/filing",
          published_at: "2026-12-01T00:00:00Z",
        },
      ],
      generated_at: "2026-12-01T01:00:00Z",
      freshness: "current",
    },
    "CAMT",
  );
  if (result.status !== "ready") throw Error();
  return result;
};
beforeEach(() => localStorage.clear());
afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});
test("변경 전 내용과 출처를 보관하고 같은 버전의 중복 저장을 막는다", () => {
  const first = saveInsight(make("이전 내용"));
  expect(saveInsight(make("이전 내용")).id).toBe(first.id);
  const second = saveInsight(make("바뀐 내용"));
  expect(second.id).not.toBe(first.id);
  const stored = JSON.parse(
    localStorage.getItem("shockgraph.saved-insights.v1") || "{}",
  );
  expect(stored.items).toHaveLength(2);
  expect(stored.items[1].briefing.summary[0].text).toBe("이전 내용");
  expect(stored.items[1].briefing.citations[0].url).toBe(
    "https://example.invalid/filing",
  );
  removeInsight(second.id);
  expect(
    JSON.parse(localStorage.getItem("shockgraph.saved-insights.v1") || "{}")
      .items[0].id,
  ).toBe(first.id);
});
test("저장 공간 거부를 성공으로 표시하지 않는다", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Quota exceeded", "QuotaExceededError");
  });
  expect(() => saveInsight(make("내용"))).toThrow(/저장하지 못했어요/);
});
test("손상된 보관함을 새 데이터로 조용히 덮어쓰지 않는다", () => {
  localStorage.setItem("shockgraph.saved-insights.v1", "broken");
  expect(() => saveInsight(make("내용"))).toThrow();
  expect(localStorage.getItem("shockgraph.saved-insights.v1")).toBe("broken");
});
