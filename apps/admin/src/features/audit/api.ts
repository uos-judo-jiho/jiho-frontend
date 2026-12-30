import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";

export type AuditLog = v2AdminModel.AuditLog;
export type AuditAction = AuditLog["action"];
export type AuditTargetType = AuditLog["targetType"];

export type AuditFilter = Omit<
  v2AdminModel.ListAuditLogsParams,
  "cursor" | "limit"
>;

/** 최근 이력부터 이어 받는다 */
export const useAuditLogs = (
  filter: AuditFilter,
  { enabled }: { enabled: boolean },
) =>
  useInfiniteQuery({
    queryKey: v2Admin.getListAuditLogsInfiniteQueryKey(filter),
    queryFn: async ({ pageParam, signal }) => {
      const { data } = await v2Admin.listAuditLogs(
        { ...filter, cursor: pageParam },
        { withCredentials: true, signal },
      );
      return data;
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap((page) => page.items),
    enabled,
    // 방금 한 작업을 확인하러 오는 화면이라 늘 새로 읽는다
    staleTime: 0,
    placeholderData: keepPreviousData,
  });
