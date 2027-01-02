import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mutation = vi.hoisted(() => ({
  error: null as unknown,
  isError: false,
  isPending: false,
  mutate: vi.fn(),
  reset: vi.fn(),
}));

vi.mock("@packages/api", () => ({
  v2Admin: { useWithdrawMyAccount: () => mutation },
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

const { WithdrawForm } = await import("./withdraw-form");

const submit = () => screen.getByRole("button", { name: "탈퇴하기" });

describe("WithdrawForm", () => {
  beforeEach(() => {
    mutation.error = null;
    mutation.isError = false;
    mutation.mutate.mockReset();
  });

  it("비밀번호와 확인을 모두 채워야 탈퇴할 수 있다", async () => {
    render(<WithdrawForm onDone={vi.fn()} />);
    await userEvent.type(screen.getByLabelText("현재 비밀번호"), "pw{Enter}");
    expect(submit()).toBeDisabled();
    expect(mutation.mutate).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(submit());
    expect(mutation.mutate).toHaveBeenCalledWith({ data: { password: "pw" } });
  });

  it("서버가 거절한 이유를 비밀번호 칸에 보인다", () => {
    mutation.isError = true;
    mutation.error = {
      response: { data: { message: "비밀번호가 일치하지 않습니다." } },
    };
    render(<WithdrawForm onDone={vi.fn()} />);
    expect(screen.getByLabelText("현재 비밀번호")).toHaveAccessibleDescription(
      "비밀번호가 일치하지 않습니다.",
    );
  });
});
