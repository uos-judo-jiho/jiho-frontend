import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mutate = vi.fn();
const useUpdateAdminUser = vi.fn(() => ({ mutate, isPending: false }));
const invalidateQueries = vi.fn();

vi.mock("@packages/api", () => ({
  v2Admin: {
    get useUpdateAdminUser() {
      return useUpdateAdminUser;
    },
    getGetAdminUserQueryKey: (adminId: number) => ["admin-user", adminId],
    getListAdminUsersQueryKey: () => ["admin-users"],
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries }),
}));

const { EditUserInfoForm } = await import("./edit-user-info-form");

const ADDITIONAL_INFO = {
  name: "김유도",
  major: "컴퓨터과학부",
  studentId: "2020920001",
  phoneNumber: "01012345678",
  generation: 34,
  graduationYear: 2026,
};

const renderForm = (onClose = vi.fn()) => {
  render(
    <EditUserInfoForm
      userId={7}
      additionalInfo={ADDITIONAL_INFO}
      onClose={onClose}
    />,
  );

  return { onClose };
};

const save = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "저장" }));
};

describe("EditUserInfoForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("서버가 내려준 값을 그대로 채워 넣는다", () => {
    renderForm();

    expect(screen.getByLabelText("이름")).toHaveValue("김유도");
    expect(screen.getByLabelText("기수")).toHaveValue(34);
    expect(screen.getByLabelText("졸업 년도")).toHaveValue(2026);
  });

  it("바꾼 칸만 보낸다", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.clear(screen.getByLabelText("학과"));
    await user.type(screen.getByLabelText("학과"), "체육학과");
    await save(user);

    await waitFor(() => expect(mutate).toHaveBeenCalledTimes(1));
    expect(mutate).toHaveBeenCalledWith({
      adminId: 7,
      data: { major: "체육학과" },
    });
  });

  it("바꾼 것이 없으면 요청하지 않고 닫는다", async () => {
    const user = userEvent.setup();
    const { onClose } = renderForm();

    await save(user);

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(mutate).not.toHaveBeenCalled();
  });

  it("졸업 년도를 비우면 null 로 보낸다 — 재학생으로 되돌릴 수 있어야 한다", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.clear(screen.getByLabelText("졸업 년도"));
    await save(user);

    await waitFor(() => expect(mutate).toHaveBeenCalledTimes(1));
    expect(mutate).toHaveBeenCalledWith({
      adminId: 7,
      data: { graduationYear: null },
    });
  });

  it("20자가 넘는 이름은 보내지 않고 막는다", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.clear(screen.getByLabelText("이름"));
    await user.type(screen.getByLabelText("이름"), "가".repeat(21));
    await save(user);

    expect(await screen.findByText("이름은 20자 이내입니다.")).toBeVisible();
    expect(mutate).not.toHaveBeenCalled();
  });

  it("취소하면 아무것도 보내지 않는다", async () => {
    const user = userEvent.setup();
    const { onClose } = renderForm();

    await user.clear(screen.getByLabelText("학과"));
    await user.click(screen.getByRole("button", { name: "취소" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mutate).not.toHaveBeenCalled();
  });
});
