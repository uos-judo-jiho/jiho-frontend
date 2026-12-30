import type { AnyRouter } from "@tanstack/react-router";

type ViewTransitionOptions = Exclude<
  AnyRouter["options"]["defaultViewTransition"],
  boolean | undefined
>;

const ARTICLE_PATH = /^\/news\/\d+\/(\d+)\/?$/;

const articleIdOf = (pathname: string) => ARTICLE_PATH.exec(pathname)?.[1];

/**
 * 오가는 글의 사진에만 전환 이름을 붙인다. 모든 카드에 붙이면 상관없는 카드까지
 * 화면에서 따로 떼어져 움직이는 사진 위에 그려진다.
 */
let coverSheet: CSSStyleSheet | undefined;
const nameCover = (articleId: string) => {
  if (!coverSheet) {
    coverSheet = new CSSStyleSheet();
    document.adoptedStyleSheets.push(coverSheet);
  }
  coverSheet.replaceSync(
    `[data-cover="${articleId}"] { view-transition-name: article-cover; }`,
  );
};

/**
 * 지호지 목록(홈 포함)과 상세를 오갈 때만 대표 사진이 이어지게 한다.
 *
 * React 의 `<ViewTransition>` 은 쓸 수 없다 — 라우터가 useSyncExternalStore 로 화면을
 * 바꾸는데, React 는 그런 동기 업데이트에 전환을 실행하지 않는다.
 *
 * 전환 종류(types)를 모르는 브라우저에서는 라우터가 아래 조건을 건너뛰고 모든 이동을
 * 전환하므로, 그런 브라우저에서는 아예 켜지 않는다.
 */
export const articleViewTransition = (): ViewTransitionOptions | undefined => {
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("selector(:active-view-transition-type(a))")
  ) {
    return undefined;
  }

  return {
    types: ({ fromLocation, toLocation }) => {
      if (!fromLocation) return false;
      const from = articleIdOf(fromLocation.pathname);
      const to = articleIdOf(toLocation.pathname);
      const articleId = from ?? to;
      // 기사에서 기사로 가는 앞뒤 글 이동에는 이어질 사진이 없다
      if (!articleId || (from && to)) return false;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return false;
      }
      nameCover(articleId);
      return ["article"];
    },
  };
};
