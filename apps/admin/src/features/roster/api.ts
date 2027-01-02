import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { PublicUser } from "@/features/user/api";
import { StaffAndAbove } from "@/shared/auth/roles";
import { extractMessage } from "@/shared/lib/extract-message";

export type RosterMember = v2AdminModel.RosterMember;
export type RosterCandidate = RosterMember["candidates"][number];

const axios = { withCredentials: true };

/** 계정 없이 훈련에 나온 사람. Staff 이상만 볼 수 있다 */
export const useRoster = ({ enabled = true }: { enabled?: boolean } = {}) =>
  v2Admin.useListRoster({
    axios,
    query: { enabled, select: (response) => response.data.items },
  });

/** 훈련일지의 참여 인원을 고를 때 쓰는, 아직 회원과 잇지 않은 사람 */
export const useRosterParticipants = (): PublicUser[] => {
  const { data: role } = v2Admin.useGetMyProfile({
    axios,
    query: { select: (response) => response.data.user.role },
  });
  const { data } = useRoster({
    enabled: !!role && StaffAndAbove.includes(role),
  });
  return (data ?? [])
    .filter((person) => !person.user)
    .map(({ id, name, generation }) => ({
      // 회원 번호와 겹치지 않게 한다
      id: -id,
      name,
      generation,
      major: null,
      graduated: false,
    }));
};

/** 명부가 바뀌면 출석과 변경 이력도 달라지므로 모두 다시 받는다 */
const useRosterMutationOptions = (done: string, failed: string) => {
  const queryClient = useQueryClient();
  return {
    axios,
    mutation: {
      onSuccess: async () => {
        await queryClient.invalidateQueries();
        toast.success(done);
      },
      onError: (error: unknown) => {
        console.error(failed, error);
        toast.error(extractMessage(error, failed));
      },
    },
  };
};

export const useUpdateRosterMember = () =>
  v2Admin.useUpdateRosterMember(
    useRosterMutationOptions("저장했습니다.", "저장하지 못했습니다."),
  );

export const useLinkRosterMember = () =>
  v2Admin.useLinkRosterMember(
    useRosterMutationOptions(
      "지난 출석을 회원에게 연결했습니다.",
      "회원과 연결하지 못했습니다.",
    ),
  );

export const useUnlinkRosterMember = () =>
  v2Admin.useLinkRosterMember(
    useRosterMutationOptions("연결을 풀었습니다.", "연결을 풀지 못했습니다."),
  );

export const useMergeRosterMembers = () =>
  v2Admin.useMergeRosterMembers(
    useRosterMutationOptions("한 사람으로 합쳤습니다.", "합치지 못했습니다."),
  );
