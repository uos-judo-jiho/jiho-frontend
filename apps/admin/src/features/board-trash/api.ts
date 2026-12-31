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

/** 다른 사람이 먼저 되살렸거나 지웠을 때도 목록을 맞추도록, 실패해도 새로 읽는다 */
const useInvalidateTrash = () => {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({
      queryKey: v2Admin.getListTrashedBoardsQueryKey(),
    });
};

export const useRestoreBoard = () => {
  const invalidateTrash = useInvalidateTrash();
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
      onSettled: () => Promise.all([invalidateBoards(), invalidateTrash()]),
    },
  });
};

/** 하나를 되살릴 수 없게 지운다 */
export const usePurgeBoard = () => {
  const invalidateTrash = useInvalidateTrash();

  return v2Admin.usePurgeBoard({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: () => {
        toast.success("게시물을 완전히 삭제했습니다.");
      },
      onError: (error) => {
        toast.error(extractMessage(error, "게시물을 삭제하지 못했습니다."));
      },
      onSettled: invalidateTrash,
    },
  });
};

export const useEmptyTrash = () => {
  const invalidateTrash = useInvalidateTrash();

  return v2Admin.useEmptyTrash({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: ({ data }) => {
        toast.success(`게시물 ${data.deleted}개를 완전히 삭제했습니다.`);
      },
      onError: (error) => {
        toast.error(extractMessage(error, "휴지통을 비우지 못했습니다."));
      },
      onSettled: invalidateTrash,
    },
  });
};

/** 지금 휴지통에 몇 개가 있고, 그중 가장 최근 것을 언제 지웠는지 */
export const fetchTrashSummary = async () => {
  const { data } = await v2Admin.listTrashedBoards(
    { limit: 1 },
    { withCredentials: true },
  );
  return { total: data.total, latestDeletedAt: data.items[0]?.deletedAt };
};
