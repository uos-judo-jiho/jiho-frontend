import { createFileRoute } from "@tanstack/react-router";

import { ShortsPage } from "@/pages/shorts/shorts-page";

export type ShortsSearch = {
  /** 지금 보고 있는 하이라이트. 새로고침 · 공유 시 위치를 복원한다. */
  highlightId?: number;
};

const toHighlightId = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) return Number(value);
  return undefined;
};

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): ShortsSearch => ({
    // 숫자로 두어야 URL 이 `?highlightId=123` 으로 유지된다. (문자열 "123" 은
    // TanStack 직렬화가 따옴표를 붙여 `%22123%22` 가 된다)
    highlightId: toHighlightId(search.highlightId),
  }),
  component: ShortsPage,
});
