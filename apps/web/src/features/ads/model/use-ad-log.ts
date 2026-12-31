import { v2Api } from "@packages/api";
import { type MouseEvent, useEffect, useRef } from "react";

import type { AdLogEvent, AdLogPayload, AdLogTarget } from "./types";
import { trackAdView } from "./view-tracker";

/** `--breakpoint-md` 와 같은 값. 기기 구분에만 쓴다. */
const DESKTOP_MIN_WIDTH = 860;

const API_EVENT = {
  ad_served: "served",
  ad_impression: "impression",
  ad_engaged: "engaged",
  ad_click: "click",
} as const satisfies Record<AdLogEvent, string>;

type Gtag = (
  command: "event",
  eventName: string,
  params: Record<string, unknown>,
) => void;

/**
 * GA4 는 `__root.tsx` 가 심은 전역 `gtag` 로 들어간다. 차단기를 쓰는 방문자에게는
 * 없을 수 있으므로 보낼 때마다 존재를 확인한다.
 */
const getGtag = () => (window as unknown as { gtag?: Gtag }).gtag;

/**
 * 광고 로그 한 건을 보낸다.
 *
 * 집계의 주 저장소는 **우리 API**(`POST /v2/ads/events`)다. GA4 는 원시 데이터를
 * 돌려주지 않아 "어느 글에서 어느 상품이 눌렸나"를 질의할 수 없어서, 그 질문에
 * 답할 수 있는 쪽을 1차로 둔다. GA4 에도 같은 이벤트를 흘려 보내 기존 대시보드의
 * 방문 흐름과 같이 볼 수 있게 한다.
 *
 * 실패를 삼킨다 — 광고 집계가 안 되는 것보다 그 때문에 화면이 깨지는 게 나쁘다.
 *
 * `navigator.sendBeacon` 을 쓰지 않는다: 광고 링크는 `target="_blank"` 로 열려
 * 우리 페이지가 그대로 살아 있으므로 전송 중에 문서가 사라질 일이 없다.
 *
 * 개발 모드에서는 콘솔로만 떨어진다. `console.debug` 는 프로덕션 빌드에서
 * esbuild `pure` 로 제거되므로(`vite.config.ts`) 번들에 남지 않는다.
 */
const sendAdLog = (event: AdLogEvent, target: AdLogTarget) => {
  if (typeof window === "undefined") return;

  const payload: AdLogPayload = {
    ...target,
    event,
    // 쿼리스트링·해시는 버린다. 개인을 식별할 값이 섞여 들어올 통로를 막는다.
    // (서버도 한 번 더 자르므로 여기서 빠뜨려도 저장되지는 않는다)
    path: window.location.pathname,
    viewport: window.matchMedia(`(min-width: ${DESKTOP_MIN_WIDTH}px)`).matches
      ? "desktop"
      : "mobile",
  };

  if (import.meta.env.DEV) {
    console.debug("[ads]", payload);
    return;
  }

  void v2Api
    .createAdEvent({
      adProductId: payload.productId,
      event: API_EVENT[event],
      placement: payload.placement,
      path: payload.path,
      boardId: payload.boardId,
      viewport: payload.viewport,
    })
    .catch(() => {
      // 집계 유실은 받아들인다 — 광고 로그 때문에 화면이 흔들리지 않게 한다
    });

  // 실림·5초는 우리 집계에만 둔다. GA4 에는 방문 흐름과 맞춰 볼 노출·클릭이면 충분하다
  if (event === "ad_served" || event === "ad_engaged") return;

  getGtag()?.("event", event, {
    ad_placement: payload.placement,
    ad_product: payload.productId,
    ad_board_id: payload.boardId,
    ad_viewport: payload.viewport,
    page_path: payload.path,
  });
};

/**
 * 광고 카드 하나의 집계. 돌려주는 값을 카드 링크에 그대로 펼친다.
 *
 * 카드가 그려질 때마다 단계별로 한 번씩만 보낸다: 실림 → 노출(절반 이상 1초) →
 * 5초 이상 봄. 클릭은 누를 때마다 보낸다. 링크의 기본 동작(새 탭)은 막지 않는다.
 *
 * **글이 바뀌면 카드를 새로 만들어야 한다**(`AdSlot` 의 `key`). 다음 글로 넘어갈 때
 * 라우터가 화면을 재사용하므로, 그러지 않으면 두 번째 글부터 노출이 빠진다.
 */
export const useAdLog = ({ placement, productId, boardId }: AdLogTarget) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const servedSent = useRef(false);
  const impressionSent = useRef(false);

  const log = (event: AdLogEvent) =>
    sendAdLog(event, { placement, productId, boardId });

  const logImpression = () => {
    if (impressionSent.current) return;
    impressionSent.current = true;
    log("ad_impression");
  };

  useEffect(() => {
    if (!ref.current) return;

    // 개발 모드의 StrictMode 는 이 효과를 두 번 돌린다
    if (!servedSent.current) {
      servedSent.current = true;
      log("ad_served");
    }
    return trackAdView(ref.current, {
      onViewable: logImpression,
      onEngaged: () => log("ad_engaged"),
    });
    // 대상이 바뀌면 카드가 새로 만들어지므로 처음 한 번이면 된다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 1초가 되기 전에 눌렀어도 본 것이다 (MRC: 클릭은 노출로 인정) */
  const logClick = () => {
    logImpression();
    log("ad_click");
  };

  return {
    ref,
    onClick: logClick,
    // 가운데 버튼(새 탭으로 열기)은 click 이 아니라 auxclick 으로 온다
    onAuxClick: (event: MouseEvent) => {
      if (event.button === 1) logClick();
    },
  };
};
