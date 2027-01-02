import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { extractMessage } from "@/shared/lib/extract-message";

export type FormSummary = v2AdminModel.RecruitmentFormSummary;
export type FormDetail = v2AdminModel.RecruitmentFormDetail;
export type Application = v2AdminModel.RecruitmentApplication;

const axios = { withCredentials: true };

/** 지원서는 수시로 들어오므로 목록과 지원서는 화면을 열 때마다 새로 읽는다 */
export const useRecruitmentForms = () =>
  v2Admin.useListRecruitmentForms({
    axios,
    query: { select: ({ data }) => data.forms, staleTime: 0 },
  });

/**
 * 모집 폼 하나. 고치는 도중에 새로 읽으면 쓰던 내용과 어긋나므로 화면을 열 때
 * 한 번만 읽는다. 그사이 다른 사람이 저장했는지는 저장할 때 서버가 확인한다.
 */
export const useRecruitmentForm = (formId: number) =>
  v2Admin.useGetRecruitmentFormById(formId, {
    axios,
    query: { select: ({ data }) => data, staleTime: Infinity, gcTime: 0 },
  });

export const useCreateRecruitmentForm = () =>
  v2Admin.useCreateRecruitmentForm({
    axios,
    mutation: {
      onError: (error) => {
        toast.error(extractMessage(error, "모집 폼을 만들지 못했습니다."));
      },
    },
  });

export const useUpdateRecruitmentForm = () =>
  v2Admin.useUpdateRecruitmentFormById({ axios });

export const useDeleteRecruitmentForm = () =>
  v2Admin.useDeleteRecruitmentForm({
    axios,
    mutation: {
      onSuccess: () => {
        toast.success("모집 폼을 삭제했습니다.");
      },
      onError: (error) => {
        toast.error(extractMessage(error, "모집 폼을 삭제하지 못했습니다."));
      },
    },
  });

export const useApplications = (formId: number) =>
  v2Admin.useListRecruitmentApplications(formId, {
    axios,
    // 연락처가 들어 있어 화면을 떠나면 남기지 않는다
    query: { select: ({ data }) => data, staleTime: 0, gcTime: 0 },
  });

/** 지원서를 바꾸는 요청은 끝나면 지원서를 다시 읽는다 */
const useRefreshApplications = (formId: number) => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: v2Admin.getListRecruitmentApplicationsQueryKey(formId),
    });
};

export const useDeleteApplication = (formId: number) => {
  const refresh = useRefreshApplications(formId);

  return v2Admin.useDeleteRecruitmentApplication({
    axios,
    mutation: {
      onSuccess: () => {
        toast.success("지원서를 삭제했습니다.");
      },
      onError: (error) => {
        toast.error(extractMessage(error, "지원서를 삭제하지 못했습니다."));
      },
      onSettled: refresh,
    },
  });
};

export const useCreateJoinLink = (formId: number) => {
  const refresh = useRefreshApplications(formId);

  return v2Admin.useCreateJoinLink({
    axios,
    mutation: {
      onError: (error) => {
        toast.error(extractMessage(error, "가입 링크를 만들지 못했습니다."));
      },
      onSettled: refresh,
    },
  });
};

export const useCancelMembership = (formId: number) => {
  const refresh = useRefreshApplications(formId);

  return v2Admin.useUpdateApplicationMembership({
    axios,
    mutation: {
      onSuccess: () => {
        toast.success("입부 확정을 취소했습니다.");
      },
      onError: (error) => {
        toast.error(extractMessage(error, "입부 확정을 취소하지 못했습니다."));
      },
      onSettled: refresh,
    },
  });
};
