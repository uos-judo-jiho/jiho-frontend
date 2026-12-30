import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { AccountingSummary } from "../api";
import { CategoryBreakdown } from "./category-breakdown";
import { MonthlyTrend } from "./monthly-trend";
import { SummaryCards } from "./summary-cards";

const group = (
  key: string,
  income: number,
  expense: number,
  count = 1,
): AccountingSummary["groups"][number] => ({
  key,
  label: key,
  categoryId: null,
  income,
  expense,
  net: income - expense,
  count,
});

const summary = (
  groups: AccountingSummary["groups"],
  openingBalance = 0,
): AccountingSummary => {
  const totalIncome = groups.reduce((sum, g) => sum + g.income, 0);
  const totalExpense = groups.reduce((sum, g) => sum + g.expense, 0);
  const net = totalIncome - totalExpense;
  return {
    from: "2026-09-01",
    to: "2026-12-30",
    groupBy: "month",
    openingBalance,
    totalIncome,
    totalExpense,
    net,
    closingBalance: openingBalance + net,
    groups,
  };
};

describe("SummaryCards", () => {
  it("음수 잔액만 강조한다", () => {
    render(
      <SummaryCards summary={summary([group("2026-09", 0, 5000)], 1000)} />,
    );
    expect(screen.getByText("-4,000원").className).toContain("text-red-600");
    expect(screen.getByText("1,000원").className).not.toContain("text-red-600");
  });
});

describe("MonthlyTrend", () => {
  it("화살표 키로 옮긴 달의 금액을 보여준다", () => {
    render(
      <MonthlyTrend
        summary={summary([
          group("2026-09", 300_000, 50_000),
          group("2026-10", 0, 70_000),
        ])}
      />,
    );
    const chart = screen.getByRole("img", { name: /월별 수입/ });
    fireEvent.focus(chart);
    expect(screen.getByRole("status").textContent).toContain("300,000원");

    fireEvent.keyDown(chart, { key: "ArrowRight" });
    expect(screen.getByRole("status").textContent).toContain("2026-10");
    expect(screen.getByRole("status").textContent).toContain("-70,000원");
  });

  it("기록이 하나도 없으면 차트 대신 안내를 보여준다", () => {
    render(<MonthlyTrend summary={summary([group("2026-09", 0, 0, 0)])} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("이 기간에 기록이 없습니다.")).toBeTruthy();
  });
});

describe("CategoryBreakdown", () => {
  it("지출이 있는 분류만 큰 순서로 비중과 함께 보여준다", () => {
    render(
      <CategoryBreakdown
        summary={summary([
          group("정기회비", 500_000, 0),
          group("용품", 0, 25_000),
          group("식비", 0, 75_000),
        ])}
      />,
    );
    const rows = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain("식비75,000원75.0%");
    expect(rows[1]).toContain("용품25,000원25.0%");
  });
});
