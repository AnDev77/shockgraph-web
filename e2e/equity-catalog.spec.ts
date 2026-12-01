import { expect, test } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";
test("기업 상세에서 원문과 채팅을 확인하고 차트 위젯을 호출하지 않는다", async ({
  page,
}) => {
  await serveInstruments(page);
  const widgetRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("tradingview"))
      widgetRequests.push(request.url());
  });
  for (const [symbol, url] of [
    ["CAMT", "https://www.camtek.com/investors/"],
    ["SPCX", "https://ir.spacex.com/"],
    ["AVGO", "https://investors.broadcom.com/"],
  ] as const) {
    await page.goto("/assets/" + symbol);
    await expect(
      page.getByRole("link", { name: /공식 IR 열기/ }),
    ).toHaveAttribute("href", url);
    await expect(page.locator("tv-advanced-chart")).toHaveCount(0);
    await page
      .getByRole("navigation", { name: symbol + " 콘텐츠" })
      .getByRole("link", { name: "채팅", exact: true })
      .click();
    await expect(
      page.getByText("이 기업의 채팅은 아직 열리지 않았어요."),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  expect(widgetRequests).toEqual([]);
});
