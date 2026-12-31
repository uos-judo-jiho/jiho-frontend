import { useState } from "react";

import { BoardPagination } from "@/features/board";
import {
  TrashedBoardList,
  useRestoreBoard,
  useTrashedBoards,
} from "@/features/board-trash";

/** 지운 게시글을 30일 안에 되살리는 화면 */
export const TrashPage = () => {
  const [page, setPage] = useState(0);
  const { data, isError } = useTrashedBoards(page);
  const restore = useRestoreBoard();

  // 마지막 쪽의 글을 모두 되살리면 그 쪽이 비므로 앞쪽으로 간다
  if (data && data.items.length === 0 && data.total > 0 && page > 0) {
    setPage(page - 1);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold">휴지통</h1>
        <p className="text-sm text-neutral-500">
          삭제한 게시물은 30일 동안 보관됩니다.
        </p>
      </div>

      {isError && !data ? (
        <p className="text-sm text-red-600">
          휴지통을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
        </p>
      ) : !data ? (
        <p className="text-sm text-neutral-500">불러오는 중…</p>
      ) : data.total === 0 ? (
        <p className="text-sm text-neutral-500">휴지통이 비어 있습니다.</p>
      ) : (
        <>
          <TrashedBoardList
            boards={data.items}
            restoringId={
              restore.isPending ? restore.variables.boardId : undefined
            }
            onRestore={({ id }) => restore.mutate({ boardId: id })}
          />
          <BoardPagination page={page} total={data.total} onChange={setPage} />
        </>
      )}
    </div>
  );
};
