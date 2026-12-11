import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { DailyDocument } from "./DailyPanel";
import { dailyFixture } from "./test-fixture";

it("등락률·거래량·불확실성·출처·고정 링크를 실제 공개 계약으로 표시한다", () => {
  render(
    <MemoryRouter>
      <DailyDocument publication={dailyFixture} stale />
    </MemoryRouter>,
  );
  expect(screen.getByText("+10%")).toBeInTheDocument();
  expect(screen.getByText("2배")).toBeInTheDocument();
  expect(screen.getByText("가능한 배경")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("이전 검토본");
  fireEvent.click(
    screen.getAllByRole("button", { name: /fixture-publisher/ })[0]!,
  );
  expect(
    screen.getByText("Revenue increased 12.5% after a company update."),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "원문 읽기 ↗" })).toHaveAttribute(
    "href",
    "https://example.com/synthetic",
  );
  expect(
    screen.getByRole("link", { name: "이 소식의 고정 링크 ↗" }),
  ).toHaveAttribute("href", `/assets/CAMT/daily/${dailyFixture.publicationId}`);
});
