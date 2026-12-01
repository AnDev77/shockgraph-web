import { expect, test } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";

test("기업 중심 탐색과 단일 메뉴를 유지하며 검색으로 상세에 이동한다", async ({ page }, testInfo) => {
  await serveInstruments(page);
  await page.route("https://widgets.tradingview-widget.com/**", route => route.abort());
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "주요 메뉴" });
  await expect(navigation).toHaveCount(1);
  await expect(navigation.getByRole("link")).toHaveCount(3);
  await expect(page.getByRole("group", { name: "종목 선택" }).getByRole("link")).toHaveCount(3);
  await expect(page.getByRole("group", { name: "종목 선택" }).getByRole("link", { name: /CAMT/ })).toHaveCount(1);
  await expect(page.getByText("공시의 핵심을 빠르게")).toHaveCount(0);
  await expect(page.getByText("월가 목표가")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("home.png"), fullPage: true });
  await page.getByRole("searchbox", { name: "기업 검색" }).fill("avgo");
  await page.locator(".desk-search-results").getByRole("link").click();
  await expect(page).toHaveURL(/\/assets\/AVGO$/);
  await expect(page.getByRole("heading", { name: "AVGO", exact: true })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await page.screenshot({ path: testInfo.outputPath("company.png"), fullPage: true });
  await navigation.getByRole("link", { name: "채팅" }).click();
  await page.getByRole("link", { name: /QQQ/ }).click();
  await expect(page.getByRole("heading", { name: "QQQ 토론방" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
