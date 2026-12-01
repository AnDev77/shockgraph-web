import { expect, test } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";

test("명시적 30일 조회와 저장 사본이 과거 공시의 기간을 유지한다", async ({ page }) => {
  await serveInstruments(page, true);
  await page.route("**/api/v1/briefings/CAMT?*", (route) => {
    if (new URL(route.request().url()).searchParams.get("window") === "7d")
      return route.fulfill({ json: { symbol: "CAMT", status: "insufficient_sources" } });
    return route.fulfill({ json: {
      symbol: "CAMT", status: "ready", stance: "withheld", freshness: "stale",
      generated_at: "2026-12-01T00:00:00Z",
      summary: [{ text: "합성 과거 공시 요약", citation_ids: ["c"] }],
      bullish_factors: [], bearish_factors: [], change_conditions: [],
      citations: [{ id: "c", title: "SEC 공시", url: "https://www.sec.gov/Archives/example.htm",
        published_at: "2026-11-04T00:00:00Z" }],
    } });
  });
  await page.goto("/assets/CAMT");
  await expect(page.getByText("최근 7일 소식을 판단하기에 확인된 자료가 부족해요.")).toBeVisible();
  await page.getByRole("combobox", { name: "브리핑 조회 기간" }).selectOption("30d");
  await expect(page).toHaveURL(/window=30d/);
  await expect(page.getByText(/최근 30일 자료에 대한 AI 해석/)).toBeVisible();
  await expect(page.getByText(/이전 브리핑입니다/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("combobox", { name: "브리핑 조회 기간" })).toHaveValue("30d");
  await page.getByRole("button", { name: "인사이트 저장", exact: true }).click();
  await page.getByRole("link", { name: /저장한 인사이트 보기/ }).click();
  await page.reload();
  await expect(page.getByText(/최근 30일 자료에 대한 AI 해석/)).toBeVisible();
  await expect(page.getByRole("link", { name: "출처 1: SEC 공시" }))
    .toHaveAttribute("href", "https://www.sec.gov/Archives/example.htm");
  await page.goto("/assets/CAMT");
  await expect(page.getByRole("combobox", { name: "브리핑 조회 기간" })).toHaveValue("7d");
  await expect(page.getByText("최근 7일 소식을 판단하기에 확인된 자료가 부족해요.")).toBeVisible();
});
