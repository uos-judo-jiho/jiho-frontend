import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { keepPreviousData, useMutation } from "@tanstack/react-query";

import { parseFilename, saveBlob } from "./lib/csv-download";
import type { Period } from "./model/period";

export type AccountingSummary = v2AdminModel.AccountingSummary;

/**
 * 기간 결산 요약. 운영진 이상만 부를 수 있다 (서버 `STAFF_AND_ABOVE`).
 *
 * 기간을 바꾸는 동안 이전 결과를 남겨 두어 화면이 깜빡이며 비지 않게 한다.
 */
export const useAccountingSummary = (
  params: v2AdminModel.GetAccountingSummaryParams,
  { enabled }: { enabled: boolean },
) =>
  v2Admin.useGetAccountingSummary(params, {
    axios: { withCredentials: true },
    query: {
      enabled,
      staleTime: 30 * 1000,
      placeholderData: keepPreviousData,
      select: (response) => response.data,
    },
  });

/**
 * 기간 기록을 CSV 로 저장한다.
 *
 * API 가 다른 origin 이라 `<a href>` 로는 쿠키가 안 갈 수 있어 axios 로 받는다.
 * Blob 으로 받아야 엑셀용 UTF-8 BOM 이 그대로 남는다 (문자열로 받으면 벗겨진다).
 */
export const useExportAccountingCsv = () =>
  useMutation({
    mutationFn: async ({ from, to }: Period) => {
      const response = await v2Admin.exportAccountingCsv(
        { from, to },
        { withCredentials: true, responseType: "blob" },
      );
      saveBlob(
        response.data as unknown as Blob,
        parseFilename(response.headers["content-disposition"]) ??
          `accounting_${from}_${to}.csv`,
      );
    },
  });
