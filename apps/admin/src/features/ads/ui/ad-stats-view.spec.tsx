import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { AdStatsView } from "./ad-stats-view";

/** 실림·5초 기록이 없는 기간의 값 */
const UNMEASURED = {
  served: 0,
  engaged: 0,
  viewableRate: null,
  engagedRate: null,
};

const day = (date: string, impressions = 10) => ({
  date,
  impressions,
  clicks: 1,
  ctr: 10,
  ...UNMEASURED,
});

const stats = (dates: string[]) => ({
  from: dates[0],
  to: dates.at(-1)!,
  totals: { impressions: 0, clicks: 0, ctr: null, ...UNMEASURED },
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

describe("구좌별 성과와 수수료", () => {
  it("수수료를 적으면 단가와 구좌별 추정 수수료가 나온다", async () => {
    const item = {
      ...UNMEASURED,
      adProductId: 1,
      productName: "테이프",
      ctr: 2,
    };
    render(
      <AdStatsView
        stats={{
          ...stats(DATES),
          totals: { ...UNMEASURED, impressions: 1000, clicks: 40, ctr: 4 },
          items: [
            {
              ...item,
              placement: "article-end",
              impressions: 600,
              clicks: 30,
            },
            { ...item, placement: "waza-end", impressions: 400, clicks: 10 },
          ],
        }}
      />,
    );
    expect(screen.queryByText("추정 수수료")).toBeNull();

    await userEvent.type(screen.getByLabelText("수수료 (원)"), "3,000");
    await userEvent.type(screen.getByLabelText("구매 건수 (선택)"), "3");

    const section = within(
      screen
        .getByRole("heading", { name: "구좌별 성과와 수수료" })
        .closest("section")!,
    );
    // 1,000회당 3,000원 · 클릭당 75원 · 전환율 7.5% · 구좌별 2,250원 / 750원
    for (const text of ["3,000원", "75원", "7.50%", "2,250원", "750원"]) {
      expect(section.getByText(text)).toBeTruthy();
    }
  });
});
