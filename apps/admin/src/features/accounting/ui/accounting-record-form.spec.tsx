import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AccountingRecord } from "../api";

const createMutate = vi.fn();
const updateMutate = vi.fn();
const useCreateAccountingRecord = vi.fn(() => ({
  mutate: createMutate,
  isPending: false,
}));
const useUpdateAccountingRecord = vi.fn(() => ({
  mutate: updateMutate,
  isPending: false,
}));
const useListAccountingCategories = vi.fn();

const CATEGORIES = [
  { id: 1, name: "회비", type: "INCOME" as const, isActive: true },
  { id: 2, name: "대관료", type: "EXPENSE" as const, isActive: true },
  { id: 3, name: "기타", type: "BOTH" as const, isActive: true },
];

vi.mock("@packages/api", () => ({
  v2Admin: {
    get useCreateAccountingRecord() {
      return useCreateAccountingRecord;
    },
    get useUpdateAccountingRecord() {
      return useUpdateAccountingRecord;
    },
    get useListAccountingCategories() {
      return useListAccountingCategories;
    },
    getListAccountingRecordsQueryKey: () => ["accounting"],
  },
}));

vi.mock("@tanstack/react-query", () => ({
  keepPreviousData: vi.fn(),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock("@/shared/hooks/useFileUpload", () => ({
  useFileUpload: () => ({ uploadFile: vi.fn(), isUploading: false }),
}));

const { AccountingRecordForm } = await import("./accounting-record-form");

const RECORD: AccountingRecord = {
  id: 11,
  type: "EXPENSE",
  amount: 120000,
  transactionDate: "2026-03-04T00:00:00.000Z",
  description: "체육관 대관",
  imageUrl: null,
  createdAt: "2026-03-04T00:00:00.000Z",
  updatedAt: "2026-03-04T00:00:00.000Z",
  category: { id: 2, name: "대관료", type: "EXPENSE", isActive: true },
  author: { id: 1, email: "admin@uosjudo.com" },
};

const submit = (
  user: ReturnType<typeof userEvent.setup>,
  name: "등록" | "수정",
) => user.click(screen.getByRole("button", { name }));

describe("AccountingRecordForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useListAccountingCategories.mockImplementation(
      (options: { query?: { select?: (r: unknown) => unknown } }) => ({
        data: options?.query?.select?.({ data: CATEGORIES }),
      }),
    );
  });

  it("새 기록은 지출로 시작하고, 지출·공용 분류만 고를 수 있다", () => {
    render(<AccountingRecordForm onClose={vi.fn()} />);

    expect(screen.getByLabelText("유형")).toHaveValue("EXPENSE");
    expect(
      [...screen.getByLabelText("분류").querySelectorAll("option")].map(
        (option) => option.textContent,
      ),
    ).toEqual(["분류 선택", "대관료", "기타"]);
  });

  it("유형을 수입으로 바꾸면 수입·공용 분류만 남는다", async () => {
    const user = userEvent.setup();
    render(<AccountingRecordForm onClose={vi.fn()} />);

    await user.selectOptions(screen.getByLabelText("유형"), "INCOME");

    await waitFor(() =>
      expect(
        [...screen.getByLabelText("분류").querySelectorAll("option")].map(
          (option) => option.textContent,
        ),
      ).toEqual(["분류 선택", "회비", "기타"]),
    );
  });

  it("빈 설명·영수증은 null 로 보낸다", async () => {
    const user = userEvent.setup();
    render(<AccountingRecordForm onClose={vi.fn()} />);

    await user.selectOptions(screen.getByLabelText("분류"), "2");
    await user.clear(screen.getByLabelText("금액"));
    await user.type(screen.getByLabelText("금액"), "35000");
    await user.clear(screen.getByLabelText("거래일"));
    await user.type(screen.getByLabelText("거래일"), "2026-03-04");
    await submit(user, "등록");

    await waitFor(() => expect(createMutate).toHaveBeenCalledTimes(1));
    expect(createMutate).toHaveBeenCalledWith({
      data: {
        type: "EXPENSE",
        categoryId: 2,
        amount: 35000,
        transactionDate: "2026-03-04",
        description: null,
        imageUrl: null,
      },
    });
  });

  it("분류를 고르지 않으면 보내지 않는다", async () => {
    const user = userEvent.setup();
    render(<AccountingRecordForm onClose={vi.fn()} />);

    await user.clear(screen.getByLabelText("금액"));
    await user.type(screen.getByLabelText("금액"), "1000");
    await submit(user, "등록");

    expect(await screen.findByText("분류를 선택해주세요.")).toBeVisible();
    expect(createMutate).not.toHaveBeenCalled();
  });

  it("고칠 때는 기존 값을 채우고 PATCH 로 보낸다", async () => {
    const user = userEvent.setup();
    render(<AccountingRecordForm record={RECORD} onClose={vi.fn()} />);

    expect(screen.getByLabelText("금액")).toHaveValue(120000);
    expect(screen.getByLabelText("거래일")).toHaveValue("2026-03-04");
    expect(screen.getByLabelText("설명")).toHaveValue("체육관 대관");

    await user.clear(screen.getByLabelText("금액"));
    await user.type(screen.getByLabelText("금액"), "130000");
    await submit(user, "수정");

    await waitFor(() => expect(updateMutate).toHaveBeenCalledTimes(1));
    expect(updateMutate).toHaveBeenCalledWith({
      id: 11,
      data: {
        type: "EXPENSE",
        categoryId: 2,
        amount: 130000,
        transactionDate: "2026-03-04",
        description: "체육관 대관",
        imageUrl: null,
      },
    });
    expect(createMutate).not.toHaveBeenCalled();
  });
});
