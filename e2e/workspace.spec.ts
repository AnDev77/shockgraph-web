import { expect, test } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";
test("시작 화면에서 인사이트로 이동하고 같은 패널에서 채팅을 연다", async ({
  page,
}, info) => {
  await serveInstruments(page);
  await page.route("**/api/v1/finance/rooms/**", (route) =>
    route.fulfill({ json: { success: true, data: [] } }),
  );
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /관심 있는 기업부터/ }),
  ).toBeVisible();
  await page.screenshot({
    path: info.outputPath("welcome.png"),
    fullPage: true,
  });
  await page.getByRole("link", { name: /기업 둘러보기/ }).click();
  await expect(page).toHaveURL(/\/insights$/);
  const nav = page.getByRole("navigation", { name: "주요 메뉴" });
  await expect(nav).toHaveCount(1);
  await expect(
    nav.getByRole("link", { name: "채팅", exact: true }),
  ).toHaveCount(0);
  const list = page.getByRole("group", { name: "종목 선택" });
  await expect(list.getByRole("link")).toHaveCount(5);
  await expect(list.getByRole("link", { name: /CAMT/ })).toHaveCount(1);
  await expect(page.locator("tv-advanced-chart")).toHaveCount(0);
  await page.getByRole("searchbox").fill("avgo");
  await page.locator(".desk-search-results").getByRole("link").click();
  await expect(page).toHaveURL(/\/assets\/AVGO$/);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await page.screenshot({
    path: info.outputPath("company.png"),
    fullPage: true,
  });
  await nav.getByRole("link", { name: "인사이트", exact: true }).click();
  await page
    .getByRole("group", { name: "종목 선택" })
    .getByRole("link", { name: /QQQ/ })
    .click();
  await expect(page.getByRole("heading", { name: "QQQ 채팅" })).toBeVisible();
  await expect(page.getByText("아직 나눈 이야기가 없어요.")).toBeVisible();
  await expect(page.getByRole("button", { name: "채팅 준비 중" })).toHaveCount(
    0,
  );
  await expect(
    page
      .getByRole("navigation", { name: "QQQ 콘텐츠" })
      .getByRole("link", { name: "인사이트", exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: info.outputPath("conversation.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
