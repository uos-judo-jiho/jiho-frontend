import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mutate = vi.fn();
const useUpdateAdminUser = vi.fn(() => ({ mutate, isPending: false }));
const useListPositions = vi.fn();
const toastError = vi.fn();

vi.mock("@packages/api", () => ({
  v2Admin: {
    get useUpdateAdminUser() {
      return useUpdateAdminUser;
    },
    get useListPositions() {
      return useListPositions;
    },
    getGetAdminUserQueryKey: (adminId: number) => ["admin-user", adminId],
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: {
    get error() {
      return toastError;
    },
    success: vi.fn(),
  },
}));

const { UserPositionsCard } = await import("./user-positions-card");

const POSITIONS = [
  {
    id: 1,
    name: "회장",
    role: "president" as const,
    children: [{ id: 2, name: "훈련 부장", role: "manager" as const }],
  },
];

const SAVED = [
  {
    positionId: 2,
    positionName: "훈련 부장",
    startDate: "2025-03",
    endDate: null,
  },
];

const renderCard = (positions: typeof SAVED = SAVED, canManage = true) => {
  render(
    <UserPositionsCard
      userId={7}
      positions={positions}
      canManage={canManage}
    />,
  );
};

const edit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "수정" }));

const save = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "저장" }));

describe("UserPositionsCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // orval 훅 계약: AxiosResponse 를 select 로 걸러낸다.
    useListPositions.mockImplementation(
      (options: { query?: { select?: (r: unknown) => unknown } }) => ({
        data: options?.query?.select?.({ data: { positions: POSITIONS } }),
      }),
    );
  });

  it("저장된 직책을 기간과 함께 보여준다", () => {
    renderCard();

    expect(screen.getByText("훈련 부장")).toBeVisible();
    expect(screen.getByText("2025년 3월 ~ 현직")).toBeVisible();
  });

  it("직책이 없으면 비어 있다고 알린다", () => {
    renderCard([]);

    expect(screen.getByText("등록된 직책이 없습니다.")).toBeVisible();
  });

  it("권한이 없으면 수정 버튼이 없다", () => {
    renderCard(SAVED, false);

    expect(screen.queryByRole("button", { name: "수정" })).toBeNull();
  });

  it("종료 년월만 고쳐 보낸다", async () => {
    const user = userEvent.setup();
    renderCard();

    await edit(user);
    await user.type(screen.getByLabelText("종료 년월"), "2026-02");
    await save(user);

    await waitFor(() => expect(mutate).toHaveBeenCalledTimes(1));
    expect(mutate).toHaveBeenCalledWith({
      adminId: 7,
      data: {
        positions: [
          { positionId: 2, startDate: "2025-03", endDate: "2026-02" },
        ],
      },
    });
  });

  it("직책을 추가해 저장하면 기존 줄과 함께 보낸다", async () => {
    const user = userEvent.setup();
    renderCard();

    await edit(user);
    await user.click(screen.getByRole("button", { name: "직책 추가" }));
    await user.selectOptions(screen.getByLabelText("직책"), "1");
    await user.type(screen.getByLabelText("시작 년월"), "2026-03");
    await save(user);

    await waitFor(() => expect(mutate).toHaveBeenCalledTimes(1));
    expect(mutate).toHaveBeenCalledWith({
      adminId: 7,
      data: {
        positions: [
          { positionId: 2, startDate: "2025-03", endDate: null },
          { positionId: 1, startDate: "2026-03", endDate: null },
        ],
      },
    });
  });

  it("이미 저장된 줄은 뺄 수 없다 — 서버가 삭제를 지원하지 않는다", async () => {
    const user = userEvent.setup();
    renderCard();

    await edit(user);

    expect(screen.queryByRole("button", { name: "빼기" })).toBeNull();
    expect(screen.getByText(/지울 수 없습니다/)).toBeVisible();
  });

  it("시작 년월을 비우면 저장하지 않고 알린다", async () => {
    const user = userEvent.setup();
    renderCard();

    await edit(user);
    await user.click(screen.getByRole("button", { name: "직책 추가" }));
    await user.selectOptions(screen.getByLabelText("직책"), "1");
    await save(user);

    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith("시작 년월을 입력해주세요."),
    );
    expect(mutate).not.toHaveBeenCalled();
  });

  it("바꾼 것이 없으면 요청하지 않고 읽기 모드로 돌아간다", async () => {
    const user = userEvent.setup();
    renderCard();

    await edit(user);
    await save(user);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "수정" })).toBeVisible(),
    );
    expect(mutate).not.toHaveBeenCalled();
  });

  it("직책 목록은 수정할 때만 받아온다", async () => {
    const user = userEvent.setup();
    renderCard();

    expect(useListPositions).toHaveBeenCalledWith(
      expect.objectContaining({
        query: expect.objectContaining({ enabled: false }),
      }),
    );

    await edit(user);

    await waitFor(() =>
      expect(useListPositions).toHaveBeenCalledWith(
        expect.objectContaining({
          query: expect.objectContaining({ enabled: true }),
        }),
      ),
    );
  });
});
