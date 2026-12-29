import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { keepPreviousData, useQueryClient } from "@tanstack/react-query";

/**
 * 회계 기록 조회·수정.
 *
 * 서버는 목록을 페이지로 나누지 않고 조건에 맞는 것을 모두 내려주므로
 * (`GET /v2/admin/accounting`), 화면에서 기간을 좁혀 쓴다. 결산 합계는 아직
 * 서버가 주지 않아 받은 목록으로 계산한다 (api#97 이 들어오면 그쪽으로 옮긴다).
 */

export type AccountingRecord = v2AdminModel.ListAccountingRecords200Item;
export type AccountingCategory = v2AdminModel.ListAccountingCategories200Item;
export type AccountingFilters = v2AdminModel.ListAccountingRecordsParams;
export type AccountingType = v2AdminModel.ListAccountingRecordsType;

export const useAccountingRecords = (filters: AccountingFilters) =>
  v2Admin.useListAccountingRecords(filters, {
    axios: { withCredentials: true },
    query: {
      // 기간·분류를 바꾸는 동안 표가 비었다가 다시 차는 깜빡임을 막는다.
      placeholderData: keepPreviousData,
      select: (response) => response.data,
    },
  });

/** 분류는 거의 바뀌지 않는다 — 폼을 여닫을 때마다 다시 받지 않는다. */
export const useAccountingCategories = () =>
  v2Admin.useListAccountingCategories({
    axios: { withCredentials: true },
    query: {
      staleTime: 10 * 60 * 1000,
      select: (response) => response.data,
    },
  });

/** 기록을 더하거나 고친 뒤, 기간 조합마다 따로 잡힌 목록 캐시를 모두 지운다. */
export const useInvalidateAccounting = () => {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({
      queryKey: v2Admin.getListAccountingRecordsQueryKey(),
    });
};
