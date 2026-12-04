import { expect, test } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";

test("기업별 수치·근거와 자료 부족을 확인한다", async ({ page }, info) => {
  await serveInstruments(page);
  await page.goto("/dev/insights/CAMT");
  await expect(
    page.getByRole("heading", { name: "매출 성장과 수익성, 함께 확인할 때" }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toContainText("1억 6,130만 달러");
  await page
    .getByRole("button", { name: "근거 1", exact: true })
    .first()
    .click();
  const evidence = page.getByRole("dialog", { name: "선택한 근거" });
  await expect(evidence).toContainText("Third Quarter 2026 Financial Results");
  await expect(evidence.getByRole("link")).toHaveAttribute(
    "href",
    /sec.gov\/Archives\/edgar\/data\/1109138/,
  );
  await expect(page.getByText(/원문 1개/)).toBeVisible();
  await page.screenshot({ path: info.outputPath("camt.png"), fullPage: true });
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "스페이스X 검토" }).click();
  await expect(
    page.getByRole("heading", {
      name: "연결 실적과 Starlink의 성장을 나눠 읽기",
    }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toContainText("1,360만 회선");
  await expect(page.getByRole("table")).toContainText("월 69달러");
  await expect(evidence).not.toBeVisible();
  await page
    .getByRole("button", { name: "근거 1", exact: true })
    .first()
    .click();
  await expect(evidence).not.toContainText(
    "Third Quarter 2026 Financial Results",
  );
  await expect(evidence.getByRole("link")).toHaveAttribute(
    "href",
    /sec.gov\/Archives\/edgar\/data\/1181412/,
  );
  await page.keyboard.press("Escape");
  await page.screenshot({ path: info.outputPath("spcx.png"), fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/dev/insights/SPCX?state=withdrawn");
  await expect(
    page.getByRole("heading", { name: "공개가 철회된 인사이트입니다." }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  for (const [state, message] of [
    ["empty", "아직 공개된 인사이트가 없어요."],
    ["error", "인사이트를 불러오지 못했어요."],
    ["loading", "인사이트를 불러오고 있어요."],
  ]) {
    await page.goto(`/dev/insights/CAMT?state=${state}`);
    await expect(page.getByText(message!, { exact: false })).toBeVisible();
    await expect(page.getByRole("table")).toHaveCount(0);
  }
});
