import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AccountingRecord } from "../api";
import { RecordForm } from "./record-form";

const create = vi.fn(() => Promise.resolve());
const update = vi.fn(() => Promise.resolve());

vi.mock("../api", () => ({
  useAccountingCategories: () => ({
    data: [
      { id: 4, name: "식비", type: "EXPENSE", isActive: true },
      { id: 1, name: "정기회비", type: "INCOME", isActive: true },
    ],
  }),
  useCreateAccountingRecord: () => ({ mutateAsync: create, isPending: false }),
  useUpdateAccountingRecord: () => ({ mutateAsync: update, isPending: false }),
  useUploadReceipt: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
const save = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: "저장" });

const record: AccountingRecord = {
  id: 1,
  type: "INCOME",
  amount: 1000,
  transactionDate: "2026-07-25T00:00:00Z",
  transactionAt: "2026-07-25T00:00:00",
  description: "거래내역 시작 전 잔액",
  counterparty: null,
  method: "OTHER",
  imageUrl: null,
  createdAt: "",
  updatedAt: "",
  category: { id: 1, name: "정기회비", type: "INCOME", isActive: true },
  author: { id: 1, email: "staff@example.com" },
};

describe("RecordForm", () => {
  beforeEach(() => vi.clearAllMocks());

  it("앞 항목을 채우면 다음 항목이 나타나고, 다 채우면 저장할 수 있다", async () => {
    render(<RecordForm onDone={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.queryByLabelText("내용")).toBeNull();

    type(/^금액/, "4500");
    expect(screen.queryByRole("group", { name: "분류" })).toBeNull();

    type("내용", "편의점");
    expect(screen.queryByLabelText("거래일시")).toBeNull();
    expect(save().disabled).toBe(true);

    press("식비");
    expect(screen.getByLabelText("메모 (선택)")).toBeTruthy();
    expect(save().disabled).toBe(false);

    fireEvent.click(save());
    await vi.waitFor(() => expect(create).toHaveBeenCalledOnce());
  });

  it("채운 항목을 지우면 저장만 막고, 나타난 항목은 숨기지 않는다", () => {
    render(<RecordForm onDone={vi.fn()} onCancel={vi.fn()} />);
    type(/^금액/, "4500");
    type("내용", "편의점");
    press("식비");
    press("수입");

    expect(save().disabled).toBe(true);
    expect(screen.getByLabelText("거래일시")).toBeTruthy();
    expect(screen.getByText("분류 항목을 채워 주세요.")).toBeTruthy();
  });

  it("수정할 때는 모두 보이고, 내용 없이 저장된 기록도 고칠 수 있다", () => {
    render(<RecordForm record={record} onDone={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByLabelText("거래일시")).toBeTruthy();
    expect(save().disabled).toBe(false);
  });
});
