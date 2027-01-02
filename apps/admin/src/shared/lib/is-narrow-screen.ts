/** 사이드바가 사라지는 너비(Tailwind `md` 미만) */
export const isNarrowScreen = () =>
  window.matchMedia("(max-width: 767px)").matches;
