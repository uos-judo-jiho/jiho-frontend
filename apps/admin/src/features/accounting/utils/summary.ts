import type {
  AccountingCategory,
  AccountingRecord,
  AccountingType,
} from "../api";

/** 수입·지출·잔액. 서버가 결산을 주기 전까지는 받은 목록으로 계산한다. */
export type AccountingSummary = {
  income: number;
  expense: number;
  balance: number;
};

export const summarize = (
  records: readonly AccountingRecord[],
): AccountingSummary => {
  const income = records
    .filter((record) => record.type === "INCOME")
    .reduce((sum, record) => sum + record.amount, 0);
  const expense = records
    .filter((record) => record.type === "EXPENSE")
    .reduce((sum, record) => sum + record.amount, 0);

  return { income, expense, balance: income - expense };
};

/** `1234567` → `1,234,567원` */
export const formatAmount = (amount: number): string =>
  `${amount.toLocaleString("ko-KR")}원`;

/** 서버가 주는 거래일(ISO 또는 YYYY-MM-DD)을 날짜 칸이 읽는 모양으로 자른다. */
export const toDateInputValue = (value: string): string => value.slice(0, 10);

/** 기본 조회 기간 — 올해 1월 1일부터 12월 31일까지. */
export const defaultDateRange = (
  now: Date = new Date(),
): { startDate: string; endDate: string } => {
  const year = now.getFullYear();

  return { startDate: `${year}-01-01`, endDate: `${year}-12-31` };
};

/**
 * 고른 유형에 쓸 수 있는 분류.
 *
 * 분류는 수입 전용·지출 전용·양쪽(`BOTH`) 으로 나뉘고, 쓰지 않게 된 분류는
 * `isActive: false` 로 남는다 — 새 기록에는 보이지 않아야 하지만 이미 그 분류로
 * 저장된 기록을 고칠 때는 골라져 있어야 해서 `keepId` 로 하나를 남겨 둔다.
 */
export const selectableCategories = (
  categories: readonly AccountingCategory[],
  type: AccountingType,
  keepId?: number,
): AccountingCategory[] =>
  categories.filter(
    (category) =>
      (category.isActive || category.id === keepId) &&
      (category.type === type || category.type === "BOTH"),
  );
