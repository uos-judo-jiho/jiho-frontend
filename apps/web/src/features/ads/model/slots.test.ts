import { v2Api } from "@packages/api";
import { describe, expect, it } from "vitest";

import { AD_SLOTS, getAdImageShape } from "../model/slots";
import { adsQueryOptions } from "../model/use-ad-products";

/**
 * 제휴 광고 구좌가 지켜야 하는 약속을 고정한다.
 *
 * 여기 있는 것들은 취향이 아니라 `docs/affiliate-ads.md` 와 공지한 개인정보
 * 처리방침·이용약관이 건 제약이다. 코드만 봐서는 왜 이렇게 생겼는지 알기
 * 어려워 되돌리기 쉬우므로, 되돌리면 테스트가 먼저 깨지게 둔다.
 */
describe("광고 구좌 정책", () => {
  /**
   * `useAdProducts` 는 `useListAds()` 를 **인자 없이** 불러야 `__root.tsx` 의
   * 프리페치와 쿼리 키가 같아진다. 인자를 하나라도 넘기면 (`{}` 조차) 키 끝에
   * 그 값이 붙어 SSR 로 받아 둔 응답을 못 쓰고 방문마다 워터폴이 생긴다.
   */
  it("프리페치 쿼리 키가 인자 없는 호출과 같다", () => {
    expect(adsQueryOptions().queryKey).toEqual(v2Api.getListAdsQueryKey());
  });

  it("인자를 넘기면 쿼리 키가 갈라진다 (위 테스트가 지키는 것)", () => {
    expect(v2Api.getListAdsQueryKey({})).not.toEqual(
      v2Api.getListAdsQueryKey(),
    );
  });

  /**
   * 구좌를 늘릴 때 이 목록도 같이 고치게 한다. 전면 팝업·인터스티셜·고정 배너,
   * 로그인·약관·처리방침 화면, 라이트박스 안은 두지 않기로 한 자리다 —
   * 새 구좌가 그중 하나가 아닌지 `docs/affiliate-ads.md` 를 보고 판단해야 한다.
   */
  it("구좌는 문서에 적힌 두 자리뿐이다", () => {
    expect(Object.keys(AD_SLOTS).sort()).toEqual(["article-end", "waza-end"]);
  });

  it("구좌 키와 placement 값이 어긋나지 않는다", () => {
    for (const [key, slot] of Object.entries(AD_SLOTS)) {
      expect(slot.placement).toBe(key);
    }
  });

  /** 한 화면에 광고를 쏟지 않는다 — 구좌당 상품 수에 상한을 둔다. */
  it("구좌당 상품 수가 2개를 넘지 않는다", () => {
    for (const slot of Object.values(AD_SLOTS)) {
      expect(slot.count).toBeGreaterThan(0);
      expect(slot.count).toBeLessThanOrEqual(2);
    }
  });
});

describe("getAdImageShape", () => {
  /**
   * 쿠팡의 "이미지+텍스트" 배너는 120×240 세로형이라 정사각형 칸에
   * `object-cover` 로 넣으면 상품명이 잘린다. 주소로만 구분한다 — 그림을 받아
   * 보고 정하면 SSR 과 첫 그림이 달라져 카드가 밀린다.
   */
  it("배너 경로는 banner 로 본다", () => {
    expect(
      getAdImageShape(
        "https://ads-partners.coupang.com/image/affiliate/banner/abc.png",
      ),
    ).toBe("banner");
  });

  it("그 밖의 썸네일은 square 로 본다", () => {
    expect(
      getAdImageShape("https://image.coupangcdn.com/image/vendor/thumb.jpg"),
    ).toBe("square");
  });

  it("주소가 아니면 square 로 떨어진다 (화면이 깨지지 않게)", () => {
    expect(getAdImageShape("not-a-url")).toBe("square");
  });
});
