import { Link } from "@tanstack/react-router";
import { Paperclip } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { RouterUrl } from "@/app/routers/router-url";
import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { extractMessage } from "@/shared/lib/extract-message";

import { type AccountingRecord, useDeleteAccountingRecord } from "../api";
import { formatWon } from "../lib/format-won";
import {
  formatTransactionAt,
  RECORD_METHOD_LABELS,
} from "../model/record-form";

/** 처음에 보이는 줄 수이자 "더보기" 한 번에 더 보이는 줄 수 */
const PAGE_SIZE = 20;

/** 거래내역처럼 지출은 음수로 보여준다 */
const signedWon = ({ type, amount }: AccountingRecord) =>
  formatWon(type === "INCOME" ? amount : -amount);

const ReceiptLink = ({ url }: { url: string | null }) =>
  url && (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs whitespace-nowrap text-neutral-600 underline"
    >
      <Paperclip aria-hidden className="size-3" />
      영수증
    </a>
  );

/** 기간 안의 기록 목록. 최근 거래가 위로 온다. 좁은 화면에서는 표 대신 두 줄짜리 목록이다 */
export const RecordTable = ({ records }: { records: AccountingRecord[] }) => {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const remove = useDeleteAccountingRecord();
  const remaining = records.length - visible;
  const shown = records.slice(0, visible);

  const handleDelete = async (record: AccountingRecord) => {
    const confirmed = await openConfirmDialog({
      title: "회계 기록을 삭제할까요?",
      description: `${formatTransactionAt(record.transactionAt)} ${record.counterparty ?? record.category.name} ${signedWon(record)} 기록이 목록과 모든 합계에서 빠집니다. 화면에서는 되돌릴 수 없습니다.`,
      confirmText: "삭제",
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await remove.mutateAsync({ id: record.id });
      toast.success("회계 기록을 삭제했습니다.");
    } catch (error) {
      toast.error(extractMessage(error, "회계 기록을 삭제하지 못했습니다."));
    }
  };

  const actions = (record: AccountingRecord) => (
    <div className="flex justify-end gap-2">
      <Button size="sm" variant="secondary" asChild>
        <Link to={RouterUrl.회계.수정({ id: record.id })}>수정</Link>
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="text-red-600"
        disabled={remove.isPending}
        onClick={() => handleDelete(record)}
      >
        삭제
      </Button>
    </div>
  );

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">
        기록{" "}
        <span className="text-sm font-normal text-neutral-500">
          {records.length.toLocaleString("ko-KR")}건
        </span>
      </h2>

      {records.length === 0 && (
        <p className="text-sm text-neutral-500">이 기간에 기록이 없습니다.</p>
      )}

      <ul className="divide-y divide-gray-200 border-y border-gray-200 md:hidden">
        {shown.map((record) => (
          <li key={record.id} className="flex flex-col gap-1 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate font-medium">
                {record.counterparty ?? record.category.name}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">
                {signedWon(record)}
              </span>
            </div>
            {record.description && (
              <p className="text-sm text-neutral-700">{record.description}</p>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="flex flex-wrap items-center gap-x-2 text-xs text-neutral-500">
                {formatTransactionAt(record.transactionAt)} ·{" "}
                {record.category.name}
                <ReceiptLink url={record.imageUrl} />
              </span>
              {actions(record)}
            </div>
          </li>
        ))}
      </ul>

      {records.length > 0 && (
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>거래일시</TableHead>
                <TableHead className="text-right">거래금액</TableHead>
                <TableHead>거래구분</TableHead>
                <TableHead>내용</TableHead>
                <TableHead>메모</TableHead>
                <TableHead>분류</TableHead>
                <TableHead className="text-right">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {formatTransactionAt(record.transactionAt)}
                  </TableCell>
                  <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">
                    {signedWon(record)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {record.method && RECORD_METHOD_LABELS[record.method]}
                  </TableCell>
                  <TableCell>{record.counterparty}</TableCell>
                  <TableCell className="min-w-40 whitespace-normal">
                    {record.description} <ReceiptLink url={record.imageUrl} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {record.category.name}
                  </TableCell>
                  <TableCell>{actions(record)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {remaining > 0 && (
        <Button
          type="button"
          variant="outline"
          className="self-center"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
        >
          더보기 ({remaining}건 남음)
        </Button>
      )}
    </section>
  );
};
