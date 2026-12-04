import { expect, test } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";
import { reviewInsights } from "../src/features/insights/fixtures";

test("승인된 실적을 고정 링크로 다시 연다", async ({ page }, info) => {
  await serveInstruments(page);
  await page.route("**/api/v2/insights/**", (route) =>
    route.fulfill({ status: 404 }),
  );
  const data = { ...reviewInsights.CAMT, fixture: false, status: "PUBLISHED" };
  await page.route("**/api/v2/instruments/CAMT/insights", (route) =>
    route.fulfill({ json: [data] }),
  );
  await page.route(`**/api/v2/insights/${data.publicationId}`, (route) =>
    route.fulfill({ json: data }),
  );
  await page.goto("/assets/CAMT");
  await expect(page.getByRole("table")).toContainText("1억 6,130만 달러");
  await page.getByRole("link", { name: "이 버전의 고정 링크 ↗" }).click();
  await page.reload();
  await expect(page.getByRole("table")).toContainText("1억 6,130만 달러");
  await page
    .getByRole("button", { name: "인사이트 저장", exact: true })
    .click();
  await page.getByRole("link", { name: "저장한 인사이트 보기 ↗" }).click();
  await page.reload();
  await expect(page.getByRole("table")).toContainText("1억 6,130만 달러");
  await expect(page.getByText(/아직 저장한 인사이트가 없어요/)).toHaveCount(0);
  await expect(page.getByText(/화면·데이터 규격 검토본/)).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("saved-publication.png"), fullPage: true });
  await page.goto("/assets/CAMT/insights/absent");
  await expect(
    page.getByText(/공개된 인사이트를 찾을 수 없어요/),
  ).toBeVisible();
});
