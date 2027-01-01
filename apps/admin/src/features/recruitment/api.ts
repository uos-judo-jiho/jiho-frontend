import { v2Admin } from "@packages/api";

/**
 * 모집 폼 구성. 고치는 도중에 새로 읽으면 쓰던 내용과 어긋나므로 화면을 열 때
 * 한 번만 읽는다. 그사이 다른 사람이 저장했는지는 저장할 때 서버가 확인한다.
 */
export const useRecruitmentForm = () =>
  v2Admin.useGetRecruitmentForm({
    axios: { withCredentials: true },
    query: {
      select: (response) => response.data,
      staleTime: Infinity,
      gcTime: 0,
    },
  });

export const useUpdateRecruitmentForm = () =>
  v2Admin.useUpdateRecruitmentForm({ axios: { withCredentials: true } });
