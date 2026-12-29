import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mutate = vi.fn();
const useWithdrawMyAccount = vi.fn(() => ({ mutate, isPending: false }));
const openConfirmDialog = vi.fn(async () => true);

vi.mock("@packages/api", () => ({
  v2Admin: {
    get useWithdrawMyAccount() {
      return useWithdrawMyAccount;
    },
  },
}));

vi.mock("@/components/common/Modals", () => ({
  get openConfirmDialog() {
    return openConfirmDialog;
  },
}));

const { WithdrawAccountForm } = await import("./withdraw-account-form");

const submit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "탈퇴하기" }));

describe("WithdrawAccountForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    openConfirmDialog.mockResolvedValue(true);
  });

  it("비밀번호를 입력하고 한 번 더 확인해야 탈퇴한다", async () => {
    const user = userEvent.setup();
    render(<WithdrawAccountForm onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText("현재 비밀번호"), "judo12345");
    await submit(user);

    await waitFor(() => expect(mutate).toHaveBeenCalledTimes(1));
    expect(openConfirmDialog).toHaveBeenCalledTimes(1);
    expect(mutate).toHaveBeenCalledWith({ data: { password: "judo12345" } });
  });

  it("확인 창에서 물러나면 탈퇴하지 않는다", async () => {
    const user = userEvent.setup();
    openConfirmDialog.mockResolvedValue(false);
    render(<WithdrawAccountForm onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText("현재 비밀번호"), "judo12345");
    await submit(user);

    await waitFor(() => expect(openConfirmDialog).toHaveBeenCalledTimes(1));
    expect(mutate).not.toHaveBeenCalled();
  });

  it("비밀번호가 비면 확인 창도 띄우지 않는다", async () => {
    const user = userEvent.setup();
    render(<WithdrawAccountForm onCancel={vi.fn()} />);

    await submit(user);

    expect(
      await screen.findByText("현재 비밀번호를 입력해주세요."),
    ).toBeVisible();
    expect(openConfirmDialog).not.toHaveBeenCalled();
    expect(mutate).not.toHaveBeenCalled();
  });

  it("취소하면 아무것도 하지 않는다", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<WithdrawAccountForm onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: "취소" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(mutate).not.toHaveBeenCalled();
  });
});
