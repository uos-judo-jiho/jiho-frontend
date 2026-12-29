import { describe, expect, it } from "vitest";
import type { AccountingCategory, AccountingRecord } from "../api";
import {
  defaultDateRange,
  formatAmount,
  selectableCategories,
  summarize,
  toDateInputValue,
} from "./summary";

const record = (
  over: Partial<AccountingRecord> & Pick<AccountingRecord, "type" | "amount">,
): AccountingRecord => ({
  id: 1,
  transactionDate: "2026-03-01",
  description: null,
  imageUrl: null,
  createdAt: "2026-03-01T00:00:00Z",
  updatedAt: "2026-03-01T00:00:00Z",
  category: { id: 1, name: "회비", type: "INCOME", isActive: true },
  author: { id: 1, email: "admin@uosjudo.com" },
  ...over,
});

const category = (
  over: Partial<AccountingCategory> & Pick<AccountingCategory, "id" | "type">,
): AccountingCategory => ({
  name: "분류",
  isActive: true,
  ...over,
});

describe("summarize", () => {
  it("수입과 지출을 따로 더하고 잔액을 낸다", () => {
    expect(
      summarize([
        record({ type: "INCOME", amount: 300000 }),
        record({ type: "INCOME", amount: 50000 }),
        record({ type: "EXPENSE", amount: 120000 }),
      ]),
    ).toEqual({ income: 350000, expense: 120000, balance: 230000 });
  });

  it("지출이 더 많으면 잔액이 음수", () => {
    expect(summarize([record({ type: "EXPENSE", amount: 1000 })])).toEqual({
      income: 0,
      expense: 1000,
      balance: -1000,
    });
  });

  it("기록이 없으면 모두 0", () => {
    expect(summarize([])).toEqual({ income: 0, expense: 0, balance: 0 });
  });
});

describe("formatAmount", () => {
  it("천 단위로 끊고 원을 붙인다", () => {
    expect(formatAmount(1234567)).toBe("1,234,567원");
    expect(formatAmount(0)).toBe("0원");
  });
});

describe("toDateInputValue", () => {
  it("ISO 든 날짜든 YYYY-MM-DD 로 자른다", () => {
    expect(toDateInputValue("2026-03-01T09:00:00.000Z")).toBe("2026-03-01");
    expect(toDateInputValue("2026-03-01")).toBe("2026-03-01");
  });
});

describe("defaultDateRange", () => {
  it("올해 1월 1일부터 12월 31일까지", () => {
    expect(defaultDateRange(new Date("2026-07-15T00:00:00Z"))).toEqual({
      startDate: "2026-01-01",
      endDate: "2026-12-31",
    });
  });
});

describe("selectableCategories", () => {
  const categories = [
    category({ id: 1, type: "INCOME", name: "회비" }),
    category({ id: 2, type: "EXPENSE", name: "대관료" }),
    category({ id: 3, type: "BOTH", name: "기타" }),
    category({ id: 4, type: "EXPENSE", name: "옛 분류", isActive: false }),
  ];

  it("고른 유형과 BOTH 만 남긴다", () => {
    expect(selectableCategories(categories, "INCOME").map((c) => c.id)).toEqual(
      [1, 3],
    );
    expect(
      selectableCategories(categories, "EXPENSE").map((c) => c.id),
    ).toEqual([2, 3]);
  });

  it("쓰지 않는 분류는 빼지만, 이미 그 분류로 저장된 기록을 고칠 때는 남긴다", () => {
    expect(
      selectableCategories(categories, "EXPENSE", 4).map((c) => c.id),
    ).toEqual([2, 3, 4]);
  });
});
