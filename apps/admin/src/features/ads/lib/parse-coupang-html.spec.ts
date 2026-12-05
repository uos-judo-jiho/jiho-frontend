import { describe, expect, it } from "vitest";

import { parseCoupangHtml } from "./parse-coupang-html";

/** 쿠팡 파트너스 "이미지+텍스트" 배너 HTML 을 그대로 복사한 것 */
const BANNER_HTML =
  '<a href="https://link.coupang.com/a/jekl64Edyu" target="_blank" referrerpolicy="unsafe-url"><img src="https://img3a.coupangcdn.com/image/affiliate/banner/2307bd922e1c845fa046360ef603e990@2x.jpg" alt="아쿠아시스 먹는샘물 무라벨, 2L, 12개" width="120" height="240"></a>';

describe("parseCoupangHtml", () => {
  it("파트너스 배너 HTML 에서 링크·이미지·상품명을 모두 뽑는다", () => {
    expect(parseCoupangHtml(BANNER_HTML)).toEqual({
      linkUrl: "https://link.coupang.com/a/jekl64Edyu",
      imageUrl:
        "https://img3a.coupangcdn.com/image/affiliate/banner/2307bd922e1c845fa046360ef603e990@2x.jpg",
      name: "아쿠아시스 먹는샘물 무라벨, 2L, 12개",
    });
  });

  it("앞뒤 공백·줄바꿈이 섞여도 같은 값을 뽑는다", () => {
    expect(
      parseCoupangHtml(`\n  ${BANNER_HTML.replace("><img", ">\n  <img")}\n`),
    ).toEqual(parseCoupangHtml(BANNER_HTML));
  });

  it("텍스트 링크면 링크 글자를 상품명으로 쓰고 이미지는 비운다", () => {
    expect(
      parseCoupangHtml(
        '<a href="https://link.coupang.com/a/abc" target="_blank">유도 손가락 테이프</a>',
      ),
    ).toEqual({
      linkUrl: "https://link.coupang.com/a/abc",
      imageUrl: undefined,
      name: "유도 손가락 테이프",
    });
  });

  it("서버가 받지 않을 주소는 못 찾은 것으로 본다", () => {
    expect(
      parseCoupangHtml(
        '<a href="https://www.coupang.com/vp/products/1"><img src="https://example.com/a.jpg" alt="상품"></a>',
      ),
    ).toEqual({ linkUrl: undefined, imageUrl: undefined, name: undefined });
  });

  it("HTML 이 아니면 아무것도 뽑지 않는다", () => {
    expect(parseCoupangHtml("그냥 글자")).toEqual({
      linkUrl: undefined,
      imageUrl: undefined,
      name: undefined,
    });
  });
});
