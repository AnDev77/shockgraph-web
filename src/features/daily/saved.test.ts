import { afterEach, expect, it } from "vitest";
import { saveDaily, removeDaily } from "./saved";
import { dailyFixture } from "./test-fixture";
afterEach(() => localStorage.clear());
it("같은 버전은 한 번 저장하고 바뀐 본문과 시험 자료는 거부한다", () => {
  const id = saveDaily(dailyFixture);
  expect(saveDaily(dailyFixture)).toBe(id);
  const changed = structuredClone(dailyFixture);
  changed.payload.title = "수정한 제목";
  expect(() => saveDaily(changed)).toThrow();
  expect(() =>
    saveDaily({
      ...dailyFixture,
      payload: { ...dailyFixture.payload, fixture: true as false },
    }),
  ).toThrow();
  removeDaily(id);
  expect(
    JSON.parse(localStorage.getItem("shockgraph.saved-daily.v1") ?? "[]"),
  ).toEqual([]);
});
