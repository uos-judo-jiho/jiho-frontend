import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import axios from "axios";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const navigate = vi.fn();
const openConfirmDialog = vi.fn(() => Promise.resolve(false));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigate,
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { href: "/news/2026/12" } }),
}));

vi.mock("@/shared/ui/confirm-dialog", () => ({ openConfirmDialog }));

vi.mock("axios", () => {
  const instance = {
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    create: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  };

  return { default: instance, ...instance };
});

const { useBoardReaction } = await import("./use-board-reaction");

const mocked = vi.mocked(
  axios as unknown as {
    get: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  },
);

/** 서버가 돌려주는 요약 응답 모양 (`AxiosResponse` 가 캐시에 담긴다). */
const summaryResponse = (count: number, reacted: boolean) => ({
  data: {
    boardId: 1,
    totalCount: count,
    reactions: [{ type: "like", count, reacted }],
  },
});

/**
 * QueryClient 는 renderHook 당 하나만 만든다 — wrapper 컴포넌트 본문에서 만들면
 * 리렌더마다 새 클라이언트가 생겨 낙관적 갱신이 통째로 사라진다.
 */
const renderReaction = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return renderHook(() => useBoardReaction(1), { wrapper });
};

describe("useBoardReaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    openConfirmDialog.mockResolvedValue(false);
  });

  it("조회한 요약에서 좋아요 수와 내 반응 여부를 읽는다", async () => {
    mocked.get.mockResolvedValue(summaryResponse(3, true));

    const { result } = renderReaction();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.count).toBe(3);
    expect(result.current.reacted).toBe(true);
  });

  it("첫 조회 전에는 0 으로 두고 isLoading 을 올린다", () => {
    // SSR·하이드레이션 직후의 첫 렌더 — 서버에서 받아 둔 값이 없다
    mocked.get.mockReturnValue(new Promise(() => {}));

    const { result } = renderReaction();

    expect(result.current.isLoading).toBe(true);
    expect(result.current.count).toBe(0);
    expect(result.current.reacted).toBe(false);
  });

  it("누르면 응답을 기다리지 않고 수를 먼저 올린다 (낙관적 갱신)", async () => {
    mocked.get.mockResolvedValue(summaryResponse(3, false));
    // 끝나지 않는 요청 — 확정 전의 화면을 보기 위해
    mocked.put.mockReturnValue(new Promise(() => {}));

    const { result } = renderReaction();
    await waitFor(() => expect(result.current.count).toBe(3));

    await act(async () => result.current.toggle());

    // 요청이 끝나기 전에 이미 올라가 있다 (put 은 영영 안 끝나는 promise 다)
    await waitFor(() => expect(result.current.count).toBe(4));
    expect(result.current.reacted).toBe(true);
    expect(mocked.put).toHaveBeenCalledTimes(1);
  });

  it("이미 누른 글이면 취소로 보내고 수를 내린다", async () => {
    mocked.get.mockResolvedValue(summaryResponse(3, true));
    mocked.delete.mockReturnValue(new Promise(() => {}));

    const { result } = renderReaction();
    await waitFor(() => expect(result.current.reacted).toBe(true));

    await act(async () => result.current.toggle());

    await waitFor(() => expect(result.current.count).toBe(2));
    expect(result.current.reacted).toBe(false);
    expect(mocked.delete).toHaveBeenCalledTimes(1);
    expect(mocked.put).not.toHaveBeenCalled();
  });

  it("성공하면 응답의 요약으로 확정한다 (재조회 없이)", async () => {
    mocked.get.mockResolvedValue(summaryResponse(3, false));
    // 서버가 동시 요청까지 반영한 값을 돌려줄 수 있다 — 낙관적 값(4)과 다르다
    mocked.put.mockResolvedValue(summaryResponse(9, true));

    const { result } = renderReaction();
    await waitFor(() => expect(result.current.count).toBe(3));

    await act(async () => result.current.toggle());

    await waitFor(() => expect(result.current.count).toBe(9));
    expect(mocked.get).toHaveBeenCalledTimes(1);
  });

  it("연달아 눌러도 요청은 한 번만 나간다", async () => {
    mocked.get.mockResolvedValue(summaryResponse(3, false));
    mocked.put.mockReturnValue(new Promise(() => {}));
    mocked.delete.mockReturnValue(new Promise(() => {}));

    const { result } = renderReaction();
    await waitFor(() => expect(result.current.count).toBe(3));

    await act(async () => result.current.toggle());
    await waitFor(() => expect(mocked.put).toHaveBeenCalledTimes(1));

    // 앞 요청이 아직 끝나지 않았으므로 두 번째 누름은 무시된다
    await act(async () => result.current.toggle());

    // put·delete 를 함께 센다 — 가드가 없으면 두 번째 누름은 (낙관적으로 이미
    // reacted 가 된 탓에) put 이 아니라 delete 로 나가므로 put 만 세면 못 잡는다
    expect(mocked.put).toHaveBeenCalledTimes(1);
    expect(mocked.delete).not.toHaveBeenCalled();
  });

  describe("비회원이 눌렀을 때 (401)", () => {
    const unauthorized = () =>
      Object.assign(new Error("unauthorized"), {
        response: { status: 401 },
      });

    it("로그인 화면으로 바로 튕기지 않고 먼저 물어본다", async () => {
      mocked.get.mockResolvedValue(summaryResponse(3, false));
      mocked.put.mockRejectedValue(unauthorized());

      const { result } = renderReaction();
      await waitFor(() => expect(result.current.count).toBe(3));

      await act(async () => result.current.toggle());

      await waitFor(() => expect(openConfirmDialog).toHaveBeenCalledTimes(1));
      // 닫기를 고르면 보던 글에 그대로 남는다
      expect(navigate).not.toHaveBeenCalled();
    });

    it("로그인하기를 고르면 보던 글을 redirectTo 로 넘긴다", async () => {
      openConfirmDialog.mockResolvedValue(true);
      mocked.get.mockResolvedValue(summaryResponse(3, false));
      mocked.put.mockRejectedValue(unauthorized());

      const { result } = renderReaction();
      await waitFor(() => expect(result.current.count).toBe(3));

      await act(async () => result.current.toggle());

      await waitFor(() =>
        expect(navigate).toHaveBeenCalledWith({
          to: "/login",
          search: { redirectTo: "/news/2026/12" },
        }),
      );
    });

    it("낙관적으로 올려 둔 수를 서버 값으로 되돌린다", async () => {
      mocked.get.mockResolvedValue(summaryResponse(3, false));
      mocked.put.mockRejectedValue(unauthorized());

      const { result } = renderReaction();
      await waitFor(() => expect(result.current.count).toBe(3));

      await act(async () => result.current.toggle());

      await waitFor(() => expect(result.current.count).toBe(3));
      expect(result.current.reacted).toBe(false);
    });
  });

  it("401 이 아닌 실패에는 모달을 띄우지 않는다", async () => {
    mocked.get.mockResolvedValue(summaryResponse(3, false));
    mocked.put.mockRejectedValue(
      Object.assign(new Error("boom"), { response: { status: 500 } }),
    );

    const { result } = renderReaction();
    await waitFor(() => expect(result.current.count).toBe(3));

    await act(async () => result.current.toggle());

    await waitFor(() => expect(result.current.count).toBe(3));
    expect(openConfirmDialog).not.toHaveBeenCalled();
  });
});
