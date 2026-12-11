import { test, expect } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";
import { dailyFixture } from "../src/features/daily/test-fixture";

test("숫자와 근거를 읽고 고정 링크·저장본·철회를 확인한다", async ({
  page,
}, info) => {
  await serveInstruments(page);
  const publication = structuredClone(dailyFixture);
  await page.route("**/api/v1/daily-briefings/CAMT", (route) =>
    route.fulfill({
      json: {
        schemaVersion: 1,
        symbol: "CAMT",
        sessionDate: "2026-10-29",
        status: "READY",
        briefing: publication,
      },
    }),
  );
  await page.route(
    `**/api/v1/daily-publications/${publication.publicationId}`,
    (route) => route.fulfill({ json: publication }),
  );
  await page.goto("/assets/CAMT");
  await expect(
    page.getByRole("article", { name: "뉴스와 주가 흐름" }),
  ).toBeVisible();
  await expect(page.getByText("+10%", { exact: true })).toBeVisible();
  await expect(page.getByText("2배", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: /fixture-publisher/ })
    .first()
    .click();
  await expect(
    page.getByText("Revenue increased 12.5% after a company update.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "원문 읽기 ↗" })).toHaveAttribute(
    "href",
    "https://example.com/synthetic",
  );
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("link", { name: "이 소식의 고정 링크 ↗" }).click();
  await page.reload();
  await expect(page.getByText("+10%", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "이 소식 저장", exact: true }).click();
  await page.getByRole("link", { name: "저장한 소식 보기 ↗" }).click();
  await page.reload();
  await expect(page.getByText("+10%", { exact: true })).toBeVisible();
  await page.route(
    `**/api/v1/daily-publications/${publication.publicationId}`,
    (route) => route.fulfill({ status: 404 }),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("현재 공개되지");
  await page.screenshot({
    path: info.outputPath("daily-saved-withdrawn.png"),
    fullPage: true,
  });
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(width.scroll).toBeLessThanOrEqual(width.client + 1);
});
test("공개본이 없으면 가짜 뉴스나 숫자로 채우지 않는다", async ({ page }) => {
  await serveInstruments(page);
  await page.goto("/assets/CAMT");
  await expect(
    page.getByText("아직 공개된 오늘의 소식이 없어요."),
  ).toBeVisible();
  await expect(page.getByText("+10%", { exact: true })).toHaveCount(0);
});
