import { Link } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import { openConfirmDialog } from "@/components/common/Modals";
import { useBoardDetail } from "@/features/board";
import {
  BoardRevisionList,
  editedAtLabel,
  useBoardRevisions,
  useRestoreRevision,
} from "@/features/board-revision";
import { extractMessage } from "@/shared/lib/extract-message";

type Board = ReturnType<typeof useBoardDetail>["data"];

const boardUrl = ({ id, type, dateTime }: Board) => {
  switch (type) {
    case "news":
      return RouterUrl.뉴스.상세({ year: Number(dateTime.slice(0, 4)), id });
    case "training":
      return RouterUrl.훈련일지.상세({ id });
    case "notice":
      return RouterUrl.공지사항.상세({ id });
  }
};

/** 게시글 하나의 수정 이력. 고치기 전 내용으로 되돌린다 */
export const BoardRevisionsPage = ({ boardId }: { boardId: number }) => {
  const { data: board } = useBoardDetail(boardId);
  const { data: revisions, error } = useBoardRevisions(boardId);
  const restore = useRestoreRevision(boardId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          to={boardUrl(board)}
          className="text-sm text-neutral-500 hover:text-neutral-800"
        >
          ← 글로 돌아가기
        </Link>
        <h1 className="text-xl font-bold [overflow-wrap:anywhere]">
          {board.title} 수정 이력
        </h1>
        <p className="text-sm text-neutral-500">
          고치기 전 내용은 30일 동안 보관됩니다.
        </p>
      </div>

      {error && !revisions ? (
        <p className="text-sm text-red-600">
          {extractMessage(error, "수정 이력을 불러오지 못했습니다.")}
        </p>
      ) : !revisions ? (
        <p className="text-sm text-neutral-500">불러오는 중…</p>
      ) : revisions.length === 0 ? (
        <p className="text-sm text-neutral-500">
          최근 30일 동안 고친 적이 없습니다.
        </p>
      ) : (
        <BoardRevisionList
          revisions={revisions}
          current={board}
          restoringId={
            restore.isPending ? restore.variables.revisionId : undefined
          }
          onRestore={async (revision) => {
            const confirmed = await openConfirmDialog({
              title: "고치기 전으로 되돌리기",
              description: `${editedAtLabel(revision)}에 고치기 전 내용으로 되돌릴까요? 그 뒤에 고친 내용도 함께 되돌아가며, 지금 내용은 이력에 남습니다.`,
              confirmText: "되돌리기",
            });
            if (confirmed) {
              restore.mutate({ boardId, revisionId: revision.id });
            }
          }}
        />
      )}
    </div>
  );
};
