import { expect, test } from "@playwright/test";
import { serveInstruments } from "./instruments-fixture";
import { reviewInsights } from "../src/features/insights/fixtures";

test("승인된 실적을 고정 링크로 다시 연다", async ({ page }, info) => {
  await serveInstruments(page);
  await page.route("**/api/v2/insights/**", (route) =>
    route.fulfill({ status: 404 }),
  );
  const data = structuredClone({
    ...reviewInsights.CAMT,
    fixture: false,
    status: "PUBLISHED",
  });
  data.comparisons[0]!.change = {
    display: "28.0%",
    value: "28.0",
    operation: "(current-previous)/previous*100; HALF_UP 1 decimal",
    factIds: ["revenue", "revenue-prior"],
  };
  data.sections[0]!.claims[0]!.text =
    "매출은 1억 6,130만 달러로 전년 동기 대비 약 28.0% 증가했습니다.";
  await page.route("**/api/v2/instruments/CAMT/insights", (route) =>
    route.fulfill({ json: [data] }),
  );
  await page.route(`**/api/v2/insights/${data.publicationId}`, (route) =>
    route.fulfill({ json: data }),
  );
  await page.goto("/assets/CAMT");
  await expect(page.getByRole("table")).toContainText("1억 6,130만 달러");
  await expect(page.getByRole("table")).toContainText("28.0%");
  await expect(
    page.getByText(
      "매출은 1억 6,130만 달러로 전년 동기 대비 약 28.0% 증가했습니다.",
    ),
  ).toBeVisible();
  const value = page.getByRole("button", {
    name: "1억 6,130만 달러",
    exact: true,
  });
  await value.click();
  await expect(page.getByRole("dialog", { name: "선택한 근거" })).toContainText(
    "매출과 GAAP 매출총이익",
  );
  await page.keyboard.press("Escape");
  await expect(value).toBeFocused();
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
  await page.screenshot({
    path: info.outputPath("saved-publication.png"),
    fullPage: true,
  });
  await page.route(`**/api/v2/insights/${data.publicationId}`, (route) =>
    route.fulfill({
      json: {
        ...data,
        status: "WITHDRAWN",
        title: "공개가 철회된 인사이트",
        facts: [],
        comparisons: [],
        sections: [],
        withdrawalReason: "비교 기간 재검토",
      },
    }),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("공개가 철회됐어요");
  await expect(page.getByRole("table")).not.toBeVisible();
  await page.getByText("당시 저장한 본문 보기", { exact: true }).click();
  await expect(page.getByRole("table")).toContainText("28.0%");
  await page.goto("/assets/CAMT/insights/absent");
  await expect(
    page.getByText(/공개된 인사이트를 찾을 수 없어요/),
  ).toBeVisible();
});
