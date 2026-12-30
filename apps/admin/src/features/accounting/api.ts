import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import {
  keepPreviousData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { parseFilename, saveBlob } from "./lib/csv-download";
import type { Period } from "./model/period";

export type AccountingSummary = v2AdminModel.AccountingSummary;
export type StatementImport = v2AdminModel.AccountingStatementImport;
export type AccountingRecord = Awaited<
  ReturnType<typeof v2Admin.listAccountingRecords>
>["data"][number];
export type AccountingCategory = Awaited<
  ReturnType<typeof v2Admin.listAccountingCategories>
>["data"][number];

const withCredentials = { axios: { withCredentials: true } } as const;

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
    ...withCredentials,
    query: {
      enabled,
      staleTime: 30 * 1000,
      placeholderData: keepPreviousData,
      select: (response) => response.data,
    },
  });

/** 내보낼 수 있는 형식. 엑셀은 은행 거래내역과 같은 모양이다 */
export type ExportFormat = "xlsx" | "csv";

const EXPORTERS = {
  xlsx: v2Admin.exportAccountingXlsx,
  csv: v2Admin.exportAccountingCsv,
};

/**
 * 기간 기록을 파일로 저장한다.
 *
 * API 가 다른 origin 이라 `<a href>` 로는 쿠키가 안 갈 수 있어 axios 로 받는다.
 * Blob 으로 받아야 엑셀 파일이 깨지지 않고, CSV 의 UTF-8 BOM 도 그대로 남는다.
 */
export const useExportAccounting = () =>
  useMutation({
    mutationFn: async ({
      from,
      to,
      format,
    }: Period & { format: ExportFormat }) => {
      const response = await EXPORTERS[format](
        { from, to },
        { withCredentials: true, responseType: "blob" },
      );
      saveBlob(
        response.data as unknown as Blob,
        parseFilename(response.headers["content-disposition"]) ??
          `accounting_${from}_${to}.${format}`,
      );
    },
  });

/** 기간 안의 기록. 최근 거래가 위로 온다 */
export const useAccountingRecords = (
  { from, to }: Period,
  { enabled }: { enabled: boolean },
) =>
  v2Admin.useListAccountingRecords(
    { startDate: from, endDate: to },
    {
      ...withCredentials,
      query: {
        enabled,
        staleTime: 30 * 1000,
        placeholderData: keepPreviousData,
        select: (response) => response.data,
      },
    },
  );

/**
 * 수정할 기록 하나. 화면을 열 때마다 새로 받고, 여는 동안에는 다시 받지 않는다 —
 * 다른 운영진이 고친 내용을 옛 값으로 덮지 않으면서, 입력 중인 폼도 흔들리지 않게.
 */
export const useAccountingRecord = (id: number) =>
  v2Admin.useGetAccountingRecord(id, {
    ...withCredentials,
    query: {
      gcTime: 0,
      staleTime: Number.POSITIVE_INFINITY,
      select: (response) => response.data,
    },
  });

export const useAccountingCategories = () =>
  v2Admin.useListAccountingCategories({
    ...withCredentials,
    query: { select: (response) => response.data },
  });

/** 목록의 키가 요약 키의 앞부분이라, 이것 하나로 목록과 요약이 함께 갱신된다 */
const useInvalidateAccounting = () => {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({
      queryKey: v2Admin.getListAccountingRecordsQueryKey(),
    });
};

export const useCreateAccountingRecord = () => {
  const invalidate = useInvalidateAccounting();
  return v2Admin.useCreateAccountingRecord({
    ...withCredentials,
    mutation: { onSuccess: invalidate },
  });
};

export const useUpdateAccountingRecord = () => {
  const invalidate = useInvalidateAccounting();
  return v2Admin.useUpdateAccountingRecord({
    ...withCredentials,
    mutation: { onSuccess: invalidate },
  });
};

export const useDeleteAccountingRecord = () => {
  const invalidate = useInvalidateAccounting();
  return v2Admin.useDeleteAccountingRecord({
    ...withCredentials,
    mutation: { onSuccess: invalidate },
  });
};

export const useUploadReceipt = () =>
  v2Admin.useUploadAccountingReceipt(withCredentials);

/** 은행 거래내역 가져오기. `dryRun` 이면 저장하지 않고 결과만 받는다 */
export const useImportStatement = () => {
  const invalidate = useInvalidateAccounting();
  return useMutation({
    mutationFn: async ({ file, dryRun }: { file: File; dryRun: boolean }) => {
      const response = await v2Admin.importAccountingStatement(
        { file },
        { dryRun: dryRun ? "true" : "false" },
        withCredentials.axios,
      );
      return response.data;
    },
    onSuccess: (result) => (result.applied ? invalidate() : undefined),
  });
};
