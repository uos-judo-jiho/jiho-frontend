import type { v2AdminModel } from "@packages/api/model";
import { format } from "date-fns";

import type { AccountingCategory, AccountingRecord } from "../api";

export type RecordType = AccountingRecord["type"];
export type RecordMethod = NonNullable<AccountingRecord["method"]>;

export const RECORD_TYPE_LABELS: Record<RecordType, string> = {
  EXPENSE: "지출",
  INCOME: "수입",
};

/** 은행 거래내역의 "거래구분" 이름 */
export const RECORD_METHOD_LABELS: Record<RecordMethod, string> = {
  CARD: "체크카드결제",
  TRANSFER: "일반이체",
  DEPOSIT: "일반입금",
  CASHBACK: "캐시백",
  INTEREST: "예금이자",
  CASH: "현금",
  OTHER: "기타",
};

/** 구분마다 고를 수 있는 거래구분. 맨 앞이 기본값이다 */
const METHODS: Record<RecordType, RecordMethod[]> = {
  EXPENSE: ["CARD", "TRANSFER", "CASH", "OTHER"],
  INCOME: ["DEPOSIT", "CASHBACK", "INTEREST", "CASH", "OTHER"],
};

export type RecordForm = {
  type: RecordType;
  /** 고르지 않았으면 null */
  categoryId: number | null;
  method: RecordMethod | null;
  /** 쉼표 없는 숫자 문자열 */
  amount: string;
  /** 한국 시각. `datetime-local` 입력값 그대로 (YYYY-MM-DDTHH:mm[:ss]) */
  transactionAt: string;
  counterparty: string;
  description: string;
  imageUrl: string | null;
};

/** 현장에서 바로 적는 경우가 가장 많다: 방금, 체크카드로 쓴 돈 */
export const emptyRecordForm = (now: Date = new Date()): RecordForm => ({
  type: "EXPENSE",
  categoryId: null,
  method: "CARD",
  amount: "",
  transactionAt: format(now, "yyyy-MM-dd'T'HH:mm"),
  counterparty: "",
  description: "",
  imageUrl: null,
});

export const toRecordForm = (record: AccountingRecord): RecordForm => ({
  type: record.type,
  categoryId: record.category.id,
  method: record.method,
  amount: String(record.amount),
  transactionAt: record.transactionAt,
  counterparty: record.counterparty ?? "",
  description: record.description ?? "",
  imageUrl: record.imageUrl,
});

/** 이 구분(수입·지출)에서 고를 수 있는 분류 */
export const categoriesFor = (
  categories: AccountingCategory[],
  type: RecordType,
) => categories.filter((c) => c.type === "BOTH" || c.type === type);

/** 이 구분에서 고를 수 있는 거래구분. 이미 저장된 값은 목록에 없어도 보여준다 */
export const methodsFor = (type: RecordType, current: RecordMethod | null) =>
  current && !METHODS[type].includes(current)
    ? [...METHODS[type], current]
    : METHODS[type];

/** 구분을 바꾼다. 새 구분에서 쓸 수 없는 분류는 비우고 거래구분은 기본값으로 돌린다 */
export const changeType = (
  form: RecordForm,
  type: RecordType,
  categories: AccountingCategory[],
): RecordForm => {
  if (form.type === type) return form;

  const keepsCategory = categoriesFor(categories, type).some(
    (c) => c.id === form.categoryId,
  );
  return {
    ...form,
    type,
    categoryId: keepsCategory ? form.categoryId : null,
    method: METHODS[type][0],
  };
};

/** DB 열이 DECIMAL(12, 0) 이라 12자리까지 담긴다 */
const MAX_AMOUNT_DIGITS = 12;

/** 입력에서 숫자만 남긴다. 쉼표나 "원" 을 붙여 넣어도 된다 */
export const parseAmountInput = (input: string) =>
  input.replace(/\D/g, "").replace(/^0+/, "").slice(0, MAX_AMOUNT_DIGITS);

export const formatAmountInput = (amount: string) =>
  amount && Number(amount).toLocaleString("ko-KR");

/** 저장 전에 걸러 낼 오류. 화면 위에서부터 첫 오류만. 없으면 null */
export const validateRecordForm = (form: RecordForm): string | null => {
  if (!form.amount) return "금액을 입력하세요.";
  if (form.categoryId === null) return "분류를 고르세요.";
  if (!form.transactionAt) return "거래일시를 고르세요.";
  return null;
};

/** 저장할 본문. 먼저 `validateRecordForm` 을 통과해야 한다 */
export const toRecordBody = (
  form: RecordForm & { categoryId: number },
): v2AdminModel.CreateAccountingRecordBody => ({
  type: form.type,
  categoryId: form.categoryId,
  method: form.method,
  amount: Number(form.amount),
  transactionDate: form.transactionAt,
  counterparty: form.counterparty.trim() || null,
  description: form.description.trim() || null,
  imageUrl: form.imageUrl,
});

/** "2026-07-28T16:00:00" → "2026.07.28 16:00" */
export const formatTransactionAt = (at: string) =>
  at.slice(0, 16).replaceAll("-", ".").replace("T", " ");
