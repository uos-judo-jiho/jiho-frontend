import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { AdStatsView } from "./ad-stats-view";

const day = (date: string, impressions = 10) => ({
  date,
  impressions,
  clicks: 1,
  ctr: 10,
});

const stats = (dates: string[]) => ({
  from: dates[0],
  to: dates.at(-1)!,
  totals: { impressions: 0, clicks: 0, ctr: null },
  items: [],
  daily: dates.map((date) => day(date)),
});

/** 2026-12-01 ~ 2026-12-15 */
const DATES = Array.from(
  { length: 15 },
  (_, index) => `2026-12-${String(index + 1).padStart(2, "0")}`,
);

const dailyRows = () => {
  const section = screen
    .getByRole("heading", { name: "일별 추이" })
    .closest("section")!;
  // 머리글 행 빼고
  return within(section).getAllByRole("row").slice(1);
};

describe("일별 추이", () => {
  it("2026-12-05 부터, 최근 날짜가 위로, 처음엔 5줄만", () => {
    render(<AdStatsView stats={stats(DATES)} />);

    const rows = dailyRows();
    expect(rows).toHaveLength(5);
    expect(rows[0].textContent).toContain("2026-12-15");
    expect(rows[4].textContent).toContain("2026-12-11");
  });

  it("더보기를 누르면 다섯 줄씩 더 보이고, 다 보이면 버튼이 사라진다", async () => {
    render(<AdStatsView stats={stats(DATES)} />);

    // 12-05 ~ 12-15 = 11일 → 5 + 5 + 1
    await userEvent.click(
      screen.getByRole("button", { name: "더보기 (6일 남음)" }),
    );
    expect(dailyRows()).toHaveLength(10);

    await userEvent.click(
      screen.getByRole("button", { name: "더보기 (1일 남음)" }),
    );
    expect(dailyRows()).toHaveLength(11);
    expect(dailyRows().at(-1)!.textContent).toContain("2026-12-05");
    expect(screen.queryByRole("button", { name: /더보기/ })).toBeNull();
  });

  it("막대 없이 숫자만 보인다", () => {
    render(<AdStatsView stats={stats(DATES)} />);
    expect(dailyRows()[0].querySelectorAll("[aria-hidden]")).toHaveLength(0);
    expect(dailyRows()[0].textContent).toContain("10");
  });
});
