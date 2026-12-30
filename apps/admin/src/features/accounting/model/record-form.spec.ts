import { describe, expect, it } from "vitest";

import {
  changeType,
  emptyRecordForm,
  firstMissingField,
  formatAmountInput,
  formatTransactionAt,
  methodsFor,
  parseAmountInput,
  toRecordBody,
} from "./record-form";

const CATEGORIES = [
  { id: 1, name: "정기회비", type: "INCOME" as const, isActive: true },
  { id: 4, name: "식비", type: "EXPENSE" as const, isActive: true },
  { id: 8, name: "기타", type: "BOTH" as const, isActive: true },
];

const form = {
  ...emptyRecordForm(new Date(2026, 11, 30, 21, 5)),
  categoryId: 4,
  amount: "45000",
  counterparty: "편의점",
};

describe("changeType", () => {
  it("새 구분에서 쓸 수 없는 분류만 비우고, 거래구분은 기본값으로 돌린다", () => {
    expect(changeType(form, "INCOME", CATEGORIES)).toMatchObject({
      categoryId: null,
      method: "DEPOSIT",
    });
    expect(
      changeType({ ...form, categoryId: 8 }, "INCOME", CATEGORIES).categoryId,
    ).toBe(8);
  });

  it("같은 구분을 다시 누르면 고른 값을 지킨다", () => {
    const transfer = { ...form, method: "TRANSFER" as const };
    expect(changeType(transfer, "EXPENSE", CATEGORIES)).toBe(transfer);
  });
});

describe("methodsFor", () => {
  it("이미 저장된 값은 목록에 없어도 보여준다", () => {
    expect(methodsFor("EXPENSE", "CARD")).toHaveLength(4);
    expect(methodsFor("EXPENSE", "INTEREST")).toContain("INTEREST");
  });
});

describe("금액 입력", () => {
  it("숫자만 남기고 12자리로 자른다", () => {
    expect(parseAmountInput("45,000원")).toBe("45000");
    expect(parseAmountInput("-0050")).toBe("50");
    expect(parseAmountInput("0")).toBe("");
    expect(parseAmountInput("1234567890123")).toHaveLength(12);
  });

  it("쉼표를 붙여 보여주고, 비었으면 비운 채 둔다", () => {
    expect(formatAmountInput("45000")).toBe("45,000");
    expect(formatAmountInput("")).toBe("");
  });
});

describe("저장", () => {
  it("채우지 않은 첫 필수 항목을 순서대로 알려준다", () => {
    const empty = emptyRecordForm();
    expect(firstMissingField(empty)).toBe("amount");
    expect(firstMissingField({ ...empty, amount: "100" })).toBe("counterparty");
    expect(firstMissingField({ ...form, counterparty: "  " })).toBe(
      "counterparty",
    );
    expect(firstMissingField({ ...form, categoryId: null })).toBe("categoryId");
    expect(firstMissingField({ ...form, transactionAt: "" })).toBe(
      "transactionAt",
    );
    expect(firstMissingField(form)).toBeNull();
  });

  it("빈 글은 null 로, 시각은 고른 그대로 보낸다", () => {
    expect(toRecordBody({ ...form, description: "  " })).toEqual({
      type: "EXPENSE",
      categoryId: 4,
      method: "CARD",
      amount: 45000,
      transactionDate: "2026-12-30T21:05",
      counterparty: "편의점",
      description: null,
      imageUrl: null,
    });
  });
});

it("거래 시각을 거래내역처럼 보여준다", () => {
  expect(formatTransactionAt("2026-07-28T16:00:07")).toBe("2026.07.28 16:00");
});
