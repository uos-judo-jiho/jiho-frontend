import { format } from "date-fns";

import { Button } from "@/components/ui/button";

import type { TrashedBoard } from "../api";
import { remainingLabel } from "../model/remaining";

const TYPE_LABELS: Record<TrashedBoard["type"], string> = {
  news: "지호지",
  training: "훈련일지",
  notice: "공지",
};

type TrashedBoardListProps = {
  boards: TrashedBoard[];
  /** 되살리는 중인 글 */
  restoringId?: number;
  onRestore: (board: TrashedBoard) => void;
};

export const TrashedBoardList = ({
  boards,
  restoringId,
  onRestore,
}: TrashedBoardListProps) => (
  <ul className="flex flex-col divide-y border-y">
    {boards.map((board) => (
      <li key={board.id} className="flex items-center gap-3 py-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <strong className="text-sm font-semibold [overflow-wrap:anywhere]">
            {board.title}
          </strong>
          <p className="text-sm text-neutral-600">
            {TYPE_LABELS[board.type]} · {board.dateTime} · {board.author}
            {board.imageCount > 0 && ` · 사진 ${board.imageCount}장`}
          </p>
          <p className="text-xs text-neutral-500">
            {board.deletedBy?.name ?? "탈퇴한 회원"}님이{" "}
            <time dateTime={board.deletedAt}>
              {format(new Date(board.deletedAt), "yyyy.MM.dd HH:mm")}
            </time>
            에 삭제 · {remainingLabel(board.purgeAt)}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          aria-label={`${board.title} 되살리기`}
          disabled={restoringId !== undefined}
          onClick={() => onRestore(board)}
        >
          {restoringId === board.id ? "되살리는 중…" : "되살리기"}
        </Button>
      </li>
    ))}
  </ul>
);
