import { beforeEach, expect, it } from "vitest";
import { reviewInsights } from "./fixtures";
import { savePublication } from "./saved";
import { parseInsight } from "./contract";
beforeEach(() => localStorage.clear());
const published = () =>
  parseInsight(
    { ...reviewInsights.CAMT, fixture: false, status: "PUBLISHED" },
    "CAMT",
  );
it("같은 버전의 수치·출처를 보관하고 변경된 본문으로 덮어쓰지 않는다", () => {
  const data = published();
  const id = savePublication(data);
  expect(savePublication(data)).toBe(id);
  const altered = { ...data, title: "달라진 제목" };
  expect(() => savePublication(altered)).toThrow();
  const items = JSON.parse(
    localStorage.getItem("shockgraph.saved-publications.v2")!,
  );
  expect(items).toHaveLength(1);
  expect(items[0].insight.facts[0].value).toBe(data.facts[0]!.value);
  expect(items[0].insight.evidence[0].url).toBe(data.evidence[0]!.url);
});
it("검토본과 손상된 보관함을 정상 자료로 저장하지 않는다", () => {
  expect(() => savePublication(reviewInsights.CAMT)).toThrow();
  localStorage.setItem("shockgraph.saved-publications.v2", "broken");
  expect(() => savePublication(published())).toThrow();
});
