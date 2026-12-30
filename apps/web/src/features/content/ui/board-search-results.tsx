import { Link, linkOptions } from "@tanstack/react-router";

import { formatDate } from "@/shared/lib/format";
import type { ContentSummary } from "@/shared/lib/types/content";
import { EmptyState } from "@/shared/ui/empty-state";
import { type BoardListParams, useBoardList } from "../model/board-list";
import { splitByMatch } from "../model/board-search";
import { LoadMoreButton } from "./load-more-button";

const detailLink = (
  type: BoardListParams["type"],
  { id, dateTime }: ContentSummary,
) => {
  switch (type) {
    case "news":
      return linkOptions({
        to: "/news/$id/$newsId",
        params: { id: dateTime.slice(0, 4), newsId: String(id) },
      });
    case "training":
      return linkOptions({ to: "/photo/$id", params: { id: String(id) } });
    case "notice":
      return linkOptions({ to: "/notice/$id", params: { id: String(id) } });
  }
};

const Highlight = ({ text, q }: { text: string; q: string }) =>
  splitByMatch(text, q).map((part, i) =>
    part.matched ? (
      <mark key={i} className="bg-accent/20 text-inherit">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );

/**
 * 검색 결과. 세 게시판이 같은 모양을 쓴다 — 목록의 사진 카드로는 어디에서
 * 검색어가 나왔는지 보이지 않는다.
 */
export const BoardSearchResults = ({
  type,
  q,
}: {
  type: BoardListParams["type"];
  q: string;
}) => {
  const { items, total, hasMore, isLoadingMore, loadMore } = useBoardList({
    type,
    q,
  });

  return (
    <section aria-label="검색 결과" className="flex flex-col gap-6">
      <p role="status" className="text-caption text-ink-muted">
        ‘{q}’ 검색 결과 {total}건
      </p>
      {items.length === 0 ? (
        <EmptyState
          title="찾는 글이 없습니다"
          description="단어를 줄이거나 다른 말로 찾아보세요."
        />
      ) : (
        <ul className="flex flex-col border-t border-line">
          {items.map((item) => (
            <li key={item.id} className="border-b border-line">
              <Link
                {...detailLink(type, item)}
                className="group flex flex-col gap-1.5 py-5"
              >
                <span className="text-lead font-semibold text-ink-strong decoration-accent decoration-2 underline-offset-4 group-hover:underline">
                  <Highlight text={item.title} q={q} />
                </span>
                <span className="jd-clamp-2 text-caption text-ink-muted">
                  <Highlight text={item.excerpt} q={q} />
                </span>
                <time
                  dateTime={item.dateTime}
                  className="text-micro text-ink-subtle"
                >
                  {formatDate(item.dateTime)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {hasMore && (
        <LoadMoreButton onClick={loadMore} loading={isLoadingMore}>
          검색 결과 더 보기
        </LoadMoreButton>
      )}
    </section>
  );
};
