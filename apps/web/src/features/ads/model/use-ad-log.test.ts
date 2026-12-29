import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** 보내는 값을 들여다보려고 둔 대역. 인자 타입을 적어 둬야 `mock.calls` 가 선다. */
const createAdEvent = vi.fn((_input: Record<string, unknown>) =>
  Promise.resolve({ data: {} }),
);

vi.mock("@packages/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@packages/api")>();

  return {
    ...actual,
    v2Api: { ...actual.v2Api, createAdEvent },
  };
});

// 노출 측정은 IntersectionObserver 를 붙이는 남의 훅이라 여기서는 비켜 둔다 —
// 이 파일이 보려는 건 "무엇을 보내는가"다.
vi.mock("react-simplikit", () => ({ useImpressionRef: () => vi.fn() }));

const { useAdClickLog } = await import("../model/use-ad-log");

/**
 * 광고 로그가 **방문자를 식별하는 값을 담지 않는다**는 약속을 고정한다.
 *
 * 개인정보 처리방침 제1항이 "광고 로그는 이용자별로 결합하지 않는다"고 약속했고,
 * 서버의 `ad_events` 테이블에도 그런 칼럼이 없다. 회원 번호든 쿠키·로컬스토리지에
 * 심은 방문자 id 든 하나라도 실리면 그 약속이 깨지므로, 보내는 키를 통째로 고정해
 * 새 필드가 조용히 끼어들지 못하게 한다. 필드를 늘려야 한다면 그 조항을 먼저 읽는
 * 게 순서다.
 */
describe("광고 로그 payload", () => {
  beforeEach(() => {
    createAdEvent.mockClear();
    // DEV 에서는 콘솔로만 떨어지므로(use-ad-log.ts) 전송 경로를 보려면 꺼야 한다
    vi.stubEnv("DEV", false);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("보내는 필드가 정확히 정해진 것뿐이다 (방문자 식별자 없음)", () => {
    const { result } = renderHook(() =>
      useAdClickLog({ placement: "article-end", productId: 7, boardId: 42 }),
    );

    result.current();

    expect(createAdEvent).toHaveBeenCalledTimes(1);

    const payload = createAdEvent.mock.calls[0][0];

    expect(Object.keys(payload).sort()).toEqual([
      "adProductId",
      "boardId",
      "event",
      "path",
      "placement",
      "viewport",
    ]);
  });

  it("쿼리스트링을 떼고 경로만 보낸다", () => {
    // 쿼리스트링은 개인을 식별할 값이 섞여 들어올 통로다
    window.history.replaceState(
      {},
      "",
      "/news/2026/12?utm_source=kakao&uid=abc",
    );

    const { result } = renderHook(() =>
      useAdClickLog({ placement: "waza-end", productId: 1 }),
    );

    result.current();

    const payload = createAdEvent.mock.calls[0][0];

    expect(payload.path).toBe("/news/2026/12");
  });

  it("클릭은 click 이벤트로 보낸다", () => {
    const { result } = renderHook(() =>
      useAdClickLog({ placement: "article-end", productId: 3 }),
    );

    result.current();

    expect(createAdEvent.mock.calls[0][0]).toMatchObject({
      event: "click",
      placement: "article-end",
      adProductId: 3,
    });
  });
});
