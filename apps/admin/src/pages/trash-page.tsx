import { useState } from "react";
import { toast } from "sonner";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import { BoardPagination } from "@/features/board";
import {
  fetchTrashSummary,
  TrashedBoardList,
  useEmptyTrash,
  usePurgeBoard,
  useRestoreBoard,
  useTrashedBoards,
} from "@/features/board-trash";

/** 지운 게시글을 30일 안에 되살리거나, 기다리지 않고 완전히 지우는 화면 */
export const TrashPage = () => {
  const [page, setPage] = useState(0);
  const { data, isError, refetch } = useTrashedBoards(page);
  const restore = useRestoreBoard();
  const purge = usePurgeBoard();
  const empty = useEmptyTrash();
  const isWorking = restore.isPending || purge.isPending || empty.isPending;

  const confirmPurge = async ({ id, title }: { id: number; title: string }) => {
    const confirmed = await openConfirmDialog({
      title: "완전히 삭제",
      description: `"${title}"을(를) 완전히 삭제할까요? 사진과 수정 이력도 함께 지워지며 되살릴 수 없습니다.`,
      confirmText: "완전히 삭제",
      destructive: true,
    });
    if (confirmed) purge.mutate({ boardId: id });
  };

  // 목록을 연 뒤 다른 사람이 지운 글도 있을 수 있어, 묻기 전에 지금 상태를 읽는다.
  // 확인하는 동안 새로 들어온 글은 남도록 그 시각까지만 지운다.
  const confirmEmpty = async () => {
    try {
      const { total, latestDeletedAt } = await fetchTrashSummary();
      if (!latestDeletedAt) {
        await refetch();
        return;
      }
      const confirmed = await openConfirmDialog({
        title: "휴지통 비우기",
        description: `휴지통의 게시물 ${total}개를 모두 완전히 삭제할까요? 사진과 수정 이력도 함께 지워지며 되살릴 수 없습니다.`,
        confirmText: "비우기",
        destructive: true,
      });
      if (confirmed) empty.mutate({ params: { until: latestDeletedAt } });
    } catch {
      toast.error("휴지통을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
    }
  };

  // 마지막 쪽의 글을 모두 되살리면 그 쪽이 비므로 앞쪽으로 간다
  if (data && data.items.length === 0 && data.total > 0 && page > 0) {
    setPage(page - 1);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold">휴지통</h1>
          <p className="text-sm text-neutral-500">
            삭제한 게시물은 30일 동안 보관됩니다.
          </p>
        </div>
        {!!data?.total && (
          <Button
            type="button"
            variant="outline"
            className="text-red-600 hover:text-red-700"
            disabled={isWorking}
            onClick={confirmEmpty}
          >
            휴지통 비우기
          </Button>
        )}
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
            disabled={isWorking}
            onPurge={confirmPurge}
            onRestore={({ id }) => restore.mutate({ boardId: id })}
          />
          <BoardPagination page={page} total={data.total} onChange={setPage} />
        </>
      )}
    </div>
  );
};
