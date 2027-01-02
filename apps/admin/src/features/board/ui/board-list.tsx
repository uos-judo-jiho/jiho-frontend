import type { v2AdminModel } from "@packages/api/model";
import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";

import { formatDay } from "../model/format-day";

/** 게시글 목록. 줄 전체를 눌러 글을 연다 */
export const BoardList = ({
  boards,
  toHref,
}: {
  boards: v2AdminModel.BoardSummary[];
  toHref: (id: number) => string;
}) => (
  <ul className="divide-y divide-gray-200 border-y border-gray-200">
    {boards.map((board) => (
      <li key={board.id}>
        <Link
          to={toHref(board.id)}
          className="flex flex-col gap-0.5 rounded-sm px-1 py-3 outline-none hover:bg-neutral-100 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span className="font-medium [overflow-wrap:anywhere]">
            {board.title}
          </span>
          {/* 훈련일지는 제목이 모두 같아 본문 첫머리가 있어야 구별된다 */}
          {board.excerpt && (
            <span className="truncate text-sm text-neutral-600">
              {board.excerpt}
            </span>
          )}
          <span className="flex flex-wrap items-center gap-x-1.5 text-sm text-neutral-500">
            {formatDay(board.dateTime)} · {board.author}
            {board.type === "training" &&
              board.tags.length > 0 &&
              ` · ${board.tags.length}명 참여`}
            {board.imageCount > 0 && ` · 사진 ${board.imageCount}장`}
            {board.reactionCount > 0 && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                · <Heart aria-hidden className="size-3.5" />
                <span className="sr-only">좋아요</span>
                {board.reactionCount}
              </span>
            )}
          </span>
        </Link>
      </li>
    ))}
  </ul>
);
