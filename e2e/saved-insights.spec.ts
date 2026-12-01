import { expect, test } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";
test("저장한 요약과 원문은 현재 브리핑이 바뀌고 새로고침해도 유지된다", async ({
  page,
}) => {
  await serveInstruments(page, true);
  let text = "저장할 이전 요약";
  await page.route("**/api/v1/briefings/CAMT?window=7d", (route) =>
    route.fulfill({
      json: {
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
            title: "합성 원문",
            url: "https://example.invalid/old-filing",
            published_at: "2026-12-01T00:00:00Z",
          },
        ],
        generated_at: "2026-12-01T01:00:00Z",
        freshness: "current",
      },
    }),
  );
  await page.goto("/assets/CAMT");
  await page
    .getByRole("button", { name: "인사이트 저장", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: /저장한 인사이트 보기/ }),
  ).toBeVisible();
  text = "새롭게 바뀐 요약";
  await page.reload();
  await expect(page.getByText("새롭게 바뀐 요약")).toBeVisible();
  await page
    .getByRole("button", { name: "인사이트 저장", exact: true })
    .click();
  await page
    .getByRole("navigation", { name: "주요 메뉴" })
    .getByRole("link", { name: "저장한 인사이트", exact: true })
    .click();
  await expect(page.locator(".saved-list article")).toHaveCount(2);
  await page.getByRole("link", { name: /저장할 이전 요약/ }).click();
  await page.reload();
  await expect(page.getByText("저장할 이전 요약")).toBeVisible();
  await expect(page.getByText("새롭게 바뀐 요약")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "출처 1: 합성 원문" }),
  ).toHaveAttribute("href", "https://example.invalid/old-filing");
  await expect(page.getByText(/로그인 계정과 동기화되지/)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
