import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mutate = vi.fn();
const useResetAdminUserPassword = vi.fn(() => ({ mutate, isPending: false }));

vi.mock("@packages/api", () => ({
  v2Admin: {
    get useResetAdminUserPassword() {
      return useResetAdminUserPassword;
    },
  },
}));

const { ResetUserPasswordForm } = await import("./reset-user-password-form");

const renderForm = (onClose = vi.fn()) => {
  render(<ResetUserPasswordForm userId={7} onClose={onClose} />);

  return { onClose };
};

const submit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "초기화" }));

describe("ResetUserPasswordForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("두 칸이 같으면 새 비밀번호를 보낸다", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("새 비밀번호"), "judo12345");
    await user.type(screen.getByLabelText("새 비밀번호 확인"), "judo12345");
    await submit(user);

    await waitFor(() => expect(mutate).toHaveBeenCalledTimes(1));
    expect(mutate).toHaveBeenCalledWith({
      adminId: 7,
      data: { newPassword: "judo12345", newPasswordConfirm: "judo12345" },
    });
  });

  it("두 칸이 다르면 보내지 않는다", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("새 비밀번호"), "judo12345");
    await user.type(screen.getByLabelText("새 비밀번호 확인"), "judo54321");
    await submit(user);

    expect(
      await screen.findByText("새 비밀번호가 일치하지 않습니다."),
    ).toBeVisible();
    expect(mutate).not.toHaveBeenCalled();
  });

  it("숫자가 없거나 8자 미만이면 보내지 않는다 — 서버와 같은 규칙", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("새 비밀번호"), "judojudo");
    await user.type(screen.getByLabelText("새 비밀번호 확인"), "judojudo");
    await submit(user);

    expect(
      await screen.findByText("숫자를 하나 이상 포함해야 합니다."),
    ).toBeVisible();
    expect(mutate).not.toHaveBeenCalled();
  });

  it("새 비밀번호가 자동으로 전달되지 않는다고 안내한다", () => {
    renderForm();

    expect(screen.getByText(/자동 발송되지 않습니다/)).toBeVisible();
  });

  it("취소하면 닫기만 한다", async () => {
    const user = userEvent.setup();
    const { onClose } = renderForm();

    await user.click(screen.getByRole("button", { name: "취소" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mutate).not.toHaveBeenCalled();
  });
});
