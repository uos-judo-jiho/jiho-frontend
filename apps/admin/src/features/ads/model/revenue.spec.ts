import { describe, expect, it } from "vitest";

import { summarizePlacements } from "./placement-summary";
import {
  calculateRevenue,
  formatWon,
  parseAmount,
  shareByClicks,
} from "./revenue";

describe("수수료 단가", () => {
  it("노출 1,000회당·클릭당 수수료와 구매 전환율", () => {
    expect(
      calculateRevenue(
        { commission: 3000, orders: 2 },
        { impressions: 1500, clicks: 40 },
      ),
    ).toEqual({ perThousandViews: 2000, perClick: 75, conversionRate: 5 });
  });

  it("나눌 수 없거나 적지 않은 값은 null", () => {
    expect(
      calculateRevenue(
        { commission: 3000, orders: null },
        { impressions: 0, clicks: 0 },
      ),
    ).toEqual({ perThousandViews: null, perClick: null, conversionRate: null });
    expect(shareByClicks(3000, 0, 0)).toBeNull();
  });

  it("구좌 몫은 클릭 비율대로 나눈다", () => {
    expect(shareByClicks(3000, 30, 40)).toBe(2250);
  });

  it("입력란의 글자를 수로 읽는다", () => {
    expect(parseAmount("12,300원")).toBe(12300);
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("-5")).toBeNull();
    expect(parseAmount("1.5")).toBeNull();
  });

  it("작은 금액은 소수 한 자리까지 보인다", () => {
    expect(formatWon(7.53)).toBe("7.5원");
    expect(formatWon(12345.6)).toBe("12,346원");
    expect(formatWon(null)).toBe("–");
  });
});

it("상품별 행을 구좌별로 합친다", () => {
  expect(
    summarizePlacements([
      { placement: "waza-end", impressions: 50, clicks: 0 },
      { placement: "article-end", impressions: 100, clicks: 1 },
      { placement: "article-end", impressions: 100, clicks: 3 },
    ]),
  ).toEqual([
    { placement: "article-end", impressions: 200, clicks: 4, ctr: 2 },
    { placement: "waza-end", impressions: 50, clicks: 0, ctr: 0 },
  ]);
});
