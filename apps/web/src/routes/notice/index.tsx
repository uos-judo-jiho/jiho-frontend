import { createFileRoute } from "@tanstack/react-router";

import { NoticeIndexPage } from "@/pages/notice/notice-index-page";

import {
  boardListInfiniteQueryOptions,
  parseBoardSearch,
} from "@/features/content";
import { seoHead } from "@/features/seo/head";

export const Route = createFileRoute("/notice/")({
  validateSearch: parseBoardSearch,
  loaderDeps: ({ search: { q } }) => ({ q }),
  loader: async ({ context, deps: { q } }) => {
    try {
      await context.queryClient.ensureInfiniteQueryData(
        boardListInfiniteQueryOptions({ type: "notice", q }),
      );
    } catch (error) {
      console.error("[SSR] Notices prefetch error:", error);
    }
  },
  head: () =>
    seoHead({
      title: "Notice",
      pathname: "/notice",
    }),
  component: NoticeIndexPage,
});
