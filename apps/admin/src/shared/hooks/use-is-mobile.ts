import { useSyncExternalStore } from "react";

/** Tailwind 의 md 보다 좁은 화면 */
const QUERY = "(max-width: 767px)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/**
 * 좁은 화면인지. 모양만 다르면 CSS 로 나누고, 둘 다 그려 두면 안 되는 것(단축키를
 * 듣는 빠른 이동 등)에만 쓴다.
 */
export const useIsMobile = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches);
