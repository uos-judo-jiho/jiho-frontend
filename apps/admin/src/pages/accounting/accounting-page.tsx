import { openConfirmDialog } from "@/components/common/Modals";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  useAccountingCategories,
  useAccountingRecords,
  useInvalidateAccounting,
  type AccountingFilters,
  type AccountingRecord,
} from "@/features/accounting/api";
import { AccountingRecordForm } from "@/features/accounting/ui/accounting-record-form";
import {
  defaultDateRange,
  formatAmount,
  summarize,
  toDateInputValue,
} from "@/features/accounting/utils/summary";
import { v2Admin } from "@packages/api";
import { Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type FilterState = {
  startDate: string;
  endDate: string;
  type: "" | "INCOME" | "EXPENSE";
  categoryId: number;
};

const initialFilters = (): FilterState => ({
  ...defaultDateRange(),
  type: "",
  categoryId: 0,
});

/** 화면 상태를 서버가 받는 쿼리로 바꾼다 — 비워 둔 칸은 아예 보내지 않는다. */
const toQuery = (filters: FilterState): AccountingFilters => ({
  ...(filters.startDate && { startDate: filters.startDate }),
  ...(filters.endDate && { endDate: filters.endDate }),
  ...(filters.type && { type: filters.type }),
  ...(filters.categoryId && { categoryId: filters.categoryId }),
});

export const AccountingPage = () => {
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [isCreating, setIsCreating] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AccountingRecord | null>(
    null,
  );

  const invalidateAccounting = useInvalidateAccounting();
  const { data: categories = [] } = useAccountingCategories();
  const {
    data: records = [],
    isLoading,
    isError,
  } = useAccountingRecords(toQuery(filters));

  const summary = summarize(records);

  const deleteRecord = v2Admin.useDeleteAccountingRecord({
    axios: { withCredentials: true },
    mutation: {
      onSuccess: async () => {
        await invalidateAccounting();
        toast.success("회계 기록을 삭제했습니다.");
      },
      onError: (error) => {
        console.error("accounting delete failed:", error);
        toast.error("삭제에 실패했습니다.");
      },
    },
  });

  const handleDelete = async (record: AccountingRecord) => {
    const confirmed = await openConfirmDialog({
      title: "회계 기록 삭제",
      description: `${toDateInputValue(record.transactionDate)} · ${
        record.category.name
      } · ${formatAmount(record.amount)} 기록을 삭제할까요? 되돌릴 수 없습니다.`,
      confirmText: "삭제",
      destructive: true,
    });

    if (!confirmed) return;

    deleteRecord.mutate({ id: record.id });
  };

  const updateFilter = (patch: Partial<FilterState>) => {
    setFilters((previous) => ({ ...previous, ...patch }));
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={Wallet}
        title="회계"
        description="부비 수입과 지출을 기록하고 기간별로 확인합니다."
      />

      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <div>
            <label
              className="text-xs font-medium text-neutral-500"
              htmlFor="startDate"
            >
              시작일
            </label>
            <Input
              id="startDate"
              type="date"
              value={filters.startDate}
              onChange={(event) =>
                updateFilter({ startDate: event.target.value })
              }
            />
          </div>
          <div>
            <label
              className="text-xs font-medium text-neutral-500"
              htmlFor="endDate"
            >
              종료일
            </label>
            <Input
              id="endDate"
              type="date"
              value={filters.endDate}
              onChange={(event) =>
                updateFilter({ endDate: event.target.value })
              }
            />
          </div>
          <div>
            <label
              className="text-xs font-medium text-neutral-500"
              htmlFor="filterType"
            >
              유형
            </label>
            <select
              id="filterType"
              className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm"
              value={filters.type}
              onChange={(event) =>
                updateFilter({
                  type: event.target.value as FilterState["type"],
                })
              }
            >
              <option value="">전체</option>
              <option value="INCOME">수입</option>
              <option value="EXPENSE">지출</option>
            </select>
          </div>
          <div>
            <label
              className="text-xs font-medium text-neutral-500"
              htmlFor="filterCategory"
            >
              분류
            </label>
            <select
              id="filterCategory"
              className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm"
              value={filters.categoryId}
              onChange={(event) =>
                updateFilter({ categoryId: Number(event.target.value) })
              }
            >
              <option value={0}>전체</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <Button
            variant="outline"
            onClick={() => setFilters(initialFilters())}
          >
            올해로 초기화
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="수입" amount={summary.income} tone="income" />
        <SummaryCard label="지출" amount={summary.expense} tone="expense" />
        <SummaryCard label="잔액" amount={summary.balance} tone="balance" />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-neutral-500">총 {records.length}건</p>
        {!isCreating && editingRecord === null && (
          <Button
            size="sm"
            onClick={() => {
              setEditingRecord(null);
              setIsCreating(true);
            }}
          >
            기록 등록
          </Button>
        )}
      </div>

      {isCreating && (
        <AccountingRecordForm onClose={() => setIsCreating(false)} />
      )}

      {editingRecord !== null && (
        <AccountingRecordForm
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
        />
      )}

      <Card>
        <CardContent className="p-0">
          {isError ? (
            <p className="p-6 text-sm text-red-500">
              회계 기록을 불러오지 못했습니다.
            </p>
          ) : isLoading ? (
            <p className="p-6 text-sm text-neutral-400">불러오는 중…</p>
          ) : records.length === 0 ? (
            <p className="p-6 text-sm text-neutral-400">
              이 기간에 기록이 없습니다.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-neutral-500">
                  <tr>
                    <th className="px-3 py-2 text-left">거래일</th>
                    <th className="px-3 py-2 text-left">유형</th>
                    <th className="px-3 py-2 text-left">분류</th>
                    <th className="px-3 py-2 text-right">금액</th>
                    <th className="px-3 py-2 text-left">설명</th>
                    <th className="px-3 py-2 text-left">영수증</th>
                    <th className="px-3 py-2 text-right">작업</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} className="border-t border-slate-100">
                      <td className="px-3 py-2 whitespace-nowrap">
                        {toDateInputValue(record.transactionDate)}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={
                            record.type === "INCOME"
                              ? "text-blue-600"
                              : "text-red-600"
                          }
                        >
                          {record.type === "INCOME" ? "수입" : "지출"}
                        </span>
                      </td>
                      <td className="px-3 py-2">{record.category.name}</td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        {formatAmount(record.amount)}
                      </td>
                      <td className="px-3 py-2 text-neutral-600">
                        {record.description ?? "-"}
                      </td>
                      <td className="px-3 py-2">
                        {record.imageUrl ? (
                          <a
                            href={record.imageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            보기
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => {
                              setIsCreating(false);
                              setEditingRecord(record);
                            }}
                          >
                            수정
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-red-600"
                            onClick={() => handleDelete(record)}
                            disabled={deleteRecord.isPending}
                          >
                            삭제
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

type SummaryCardProps = {
  label: string;
  amount: number;
  tone: "income" | "expense" | "balance";
};

const TONE_CLASS: Record<SummaryCardProps["tone"], string> = {
  income: "text-blue-600",
  expense: "text-red-600",
  balance: "text-neutral-900",
};

const SummaryCard = ({ label, amount, tone }: SummaryCardProps) => (
  <Card>
    <CardContent className="p-4">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${TONE_CLASS[tone]}`}>
        {formatAmount(amount)}
      </p>
    </CardContent>
  </Card>
);
