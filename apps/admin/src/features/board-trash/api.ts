import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { BOARD_PAGE_SIZE, useInvalidateBoards } from "@/features/board";
import { extractMessage } from "@/shared/lib/extract-message";

export type TrashedBoard = v2AdminModel.TrashedBoard;

/** 지운 게시글. 자기가 되살릴 수 있는 글만 온다 */
export const useTrashedBoards = (page: number) =>
  v2Admin.useListTrashedBoards(
    { limit: BOARD_PAGE_SIZE, offset: page * BOARD_PAGE_SIZE },
    {
      axios: { withCredentials: true },
      query: {
        select: (response) => response.data,
        placeholderData: keepPreviousData,
        // 방금 지운 글을 찾으러 오는 화면이라 늘 새로 읽는다
        staleTime: 0,
      },
    },
  );

export const useRestoreBoard = () => {
  const queryClient = useQueryClient();
  const invalidateBoards = useInvalidateBoards();

  return v2Admin.useRestoreBoard({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: () => {
        toast.success("게시물을 되살렸습니다.");
      },
      onError: (error) => {
        toast.error(extractMessage(error, "게시물을 되살리지 못했습니다."));
      },
      // 다른 사람이 먼저 되살렸거나 이미 지워졌을 때도 목록을 맞춘다
      onSettled: () =>
        Promise.all([
          invalidateBoards(),
          queryClient.invalidateQueries({
            queryKey: v2Admin.getListTrashedBoardsQueryKey(),
          }),
        ]),
    },
  });
};
