import { v2Admin, v2Api } from "@packages/api";
import type { v2ApiModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { extractMessage } from "@/shared/lib/extract-message";

export type Award = v2ApiModel.Award;

const axios = { withCredentials: true };

export const useAwards = () =>
  // 첫 인자는 limit/offset 자리다. 관리 화면은 전체를 다루므로 비운다.
  v2Api.useListAwards(undefined, {
    query: { select: (response) => response.data.items },
  });

/** 저장이 끝나면 목록을 다시 받고 알린다. 실패하면 이유를 알린다 */
const useAwardMutationOptions = (done: string, failed: string) => {
  const queryClient = useQueryClient();
  return {
    axios,
    mutation: {
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: v2Api.getListAwardsQueryKey(),
        });
        toast.success(done);
      },
      onError: (error: unknown) => {
        console.error(failed, error);
        toast.error(extractMessage(error, failed));
      },
    },
  };
};

export const useCreateAward = () =>
  v2Admin.useCreateAward(
    useAwardMutationOptions(
      "수상내역을 등록했습니다.",
      "수상내역을 등록하지 못했습니다.",
    ),
  );

export const useUpdateAward = () =>
  v2Admin.useUpdateAward(
    useAwardMutationOptions(
      "수상내역을 수정했습니다.",
      "수상내역을 수정하지 못했습니다.",
    ),
  );

export const useDeleteAward = () =>
  v2Admin.useDeleteAward(
    useAwardMutationOptions(
      "수상내역을 삭제했습니다.",
      "수상내역을 삭제하지 못했습니다.",
    ),
  );

export const useReorderAwards = () =>
  v2Admin.useReorderAwards(
    useAwardMutationOptions(
      "순서를 저장했습니다.",
      "순서를 저장하지 못했습니다.",
    ),
  );
