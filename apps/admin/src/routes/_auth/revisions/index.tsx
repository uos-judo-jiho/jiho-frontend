import { createFileRoute, redirect } from "@tanstack/react-router";

import { BoardRevisionsPage } from "@/pages/board-revisions-page";
import { GeneralAndAbove, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/revisions/")({
  validateSearch: (search: Record<string, unknown>) => ({
    boardId: Number(search.boardId),
  }),
  beforeLoad: ({ context, search }) => {
    requireRole(context.me, GeneralAndAbove);
    if (!Number.isInteger(search.boardId) || search.boardId < 1) {
      throw redirect({ to: "/" });
    }
  },
  staticData: { title: "수정 이력" },
  component: BoardRevisionsRoute,
});

function BoardRevisionsRoute() {
  const { boardId } = Route.useSearch();
  return <BoardRevisionsPage key={boardId} boardId={boardId} />;
}
