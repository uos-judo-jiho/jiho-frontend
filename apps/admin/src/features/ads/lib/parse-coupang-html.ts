/**
 * 쿠팡 파트너스가 주는 HTML 코드에서 상품 폼 값을 뽑아낸다.
 *
 * 기준 모양은 파트너스 "이미지+텍스트" 배너의 HTML 이다.
 *
 * ```html
 * <a href="https://link.coupang.com/a/XXXX" target="_blank" referrerpolicy="unsafe-url">
 *   <img src="https://img3a.coupangcdn.com/image/affiliate/banner/....jpg"
 *        alt="상품명" width="120" height="240">
 * </a>
 * ```
 *
 * 다른 모양이 들어와도 뽑을 수 있는 값만 뽑는다. 서버가 받지 않을 값(파트너스
 * 링크가 아닌 주소, 쿠팡 CDN 이 아닌 이미지)은 **못 찾은 것으로** 취급한다 —
 * 그런 값을 채워 두면 저장할 때 서버에서 거부당할 뿐이다. 판정 규칙은 api 의
 * `adsDto.ts`(`isAffiliateLink`, `isCoupangImage`)와 같다.
 */

export type ParsedCoupangHtml = {
  linkUrl?: string;
  imageUrl?: string;
  name?: string;
};

const AFFILIATE_LINK_PREFIX = "https://link.coupang.com/";
const IMAGE_HOST_SUFFIX = ".coupangcdn.com";

const isAffiliateLink = (value: string) => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "link.coupang.com" &&
      value.startsWith(AFFILIATE_LINK_PREFIX)
    );
  } catch {
    return false;
  }
};

const isCoupangImage = (value: string) => {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" && url.hostname.endsWith(IMAGE_HOST_SUFFIX)
    );
  } catch {
    return false;
  }
};

const clean = (value: string | null | undefined) => {
  const trimmed = value?.replace(/\s+/g, " ").trim();
  return trimmed ? trimmed : undefined;
};

export const parseCoupangHtml = (html: string): ParsedCoupangHtml => {
  const doc = new DOMParser().parseFromString(html, "text/html");

  // 파트너스 링크를 가진 첫 <a>. 여러 개면 첫 번째 상품만 쓴다.
  const anchor = Array.from(doc.querySelectorAll("a[href]")).find((element) =>
    isAffiliateLink(element.getAttribute("href") ?? ""),
  );

  // 이미지는 링크 안의 것을 먼저 보고, 없으면 문서 전체에서 찾는다.
  const images = [
    ...(anchor ? Array.from(anchor.querySelectorAll("img[src]")) : []),
    ...Array.from(doc.querySelectorAll("img[src]")),
  ];
  const image = images.find((element) =>
    isCoupangImage(element.getAttribute("src") ?? ""),
  );

  return {
    linkUrl: clean(anchor?.getAttribute("href")),
    imageUrl: clean(image?.getAttribute("src")),
    // 배너는 alt 가 상품명이다. 텍스트 링크(<a>상품명</a>)면 링크 글자를 쓴다.
    name: clean(image?.getAttribute("alt")) ?? clean(anchor?.textContent),
  };
};
