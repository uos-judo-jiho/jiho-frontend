import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useInvalidateBoards } from "@/features/board";
import { extractMessage } from "@/shared/lib/extract-message";

/** 고치기 직전의 내용 */
export type BoardRevision = v2AdminModel.BoardRevision;

export const useBoardRevisions = (boardId: number) =>
  v2Admin.useListBoardRevisions(boardId, {
    axios: { withCredentials: true },
    query: { select: (response) => response.data.items, staleTime: 0 },
  });

export const useRestoreRevision = (boardId: number) => {
  const queryClient = useQueryClient();
  const invalidateBoards = useInvalidateBoards();

  return v2Admin.useRestoreBoardRevision({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: async () => {
        await Promise.all([
          invalidateBoards(),
          queryClient.invalidateQueries({
            queryKey: v2Admin.getGetAdminBoardQueryKey(boardId),
          }),
          queryClient.invalidateQueries({
            queryKey: v2Admin.getListBoardRevisionsQueryKey(boardId),
          }),
        ]);
        toast.success("고치기 전 내용으로 되돌렸습니다.");
      },
      onError: (error) => {
        toast.error(extractMessage(error, "되돌리지 못했습니다."));
      },
    },
  });
};
