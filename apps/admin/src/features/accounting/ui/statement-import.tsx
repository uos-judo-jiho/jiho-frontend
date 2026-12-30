import { type ChangeEvent, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { extractMessage } from "@/shared/lib/extract-message";

import { type StatementImport as Preview, useImportStatement } from "../api";
import { formatWon } from "../lib/format-won";
import { formatTransactionAt } from "../model/record-form";

const STATUS_LABELS: Record<Preview["rows"][number]["status"], string> = {
  NEW: "새 기록",
  LINKED: "기존 기록과 연결",
  DUPLICATE: "이미 있음",
};

/** 거래내역 엑셀을 고르면 결과를 미리 보여주고, 확인한 뒤에만 저장한다 */
export const StatementImport = ({ onDone }: { onDone: () => void }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const importStatement = useImportStatement();

  const handleSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const selected = input.files?.[0];
    if (!selected) return;

    setFile(selected);
    setPreview(null);
    try {
      setPreview(
        await importStatement.mutateAsync({ file: selected, dryRun: true }),
      );
    } catch (error) {
      setFile(null);
      toast.error(extractMessage(error, "거래내역을 읽지 못했습니다."));
      // 파일을 고친 뒤 같은 이름으로 다시 골라도 change 가 일어나게 비운다
      input.value = "";
    }
  };

  const handleApply = async () => {
    if (!file) return;
    try {
      const result = await importStatement.mutateAsync({ file, dryRun: false });
      toast.success(
        `새 기록 ${result.newCount}건을 넣고 ${result.linkedCount}건을 연결했습니다.`,
      );
      onDone();
    } catch (error) {
      toast.error(extractMessage(error, "거래내역을 가져오지 못했습니다."));
    }
  };

  const changes = preview ? preview.newCount + preview.linkedCount : 0;

  return (
    <div className="flex flex-col gap-6">
      <label className="flex max-w-xl flex-col gap-1.5">
        <span className="text-sm font-medium">거래내역 엑셀 (.xlsx)</span>
        <Input
          type="file"
          accept=".xlsx"
          disabled={importStatement.isPending}
          onChange={handleSelect}
        />
      </label>

      {importStatement.isPending && !preview && (
        <p className="text-sm text-neutral-500">거래내역을 읽는 중…</p>
      )}

      {preview && (
        <>
          <section className="flex flex-col gap-2 text-sm">
            <h2 className="text-lg font-semibold">
              {preview.from} ~ {preview.to}
            </h2>
            <ul className="list-disc pl-5 text-neutral-700">
              <li>새로 넣을 기록 {preview.newCount}건</li>
              <li>
                직접 적은 기록과 연결 {preview.linkedCount}건
                (메모·분류·영수증은 그대로 둡니다)
              </li>
              <li>이미 있어 건너뛰는 거래 {preview.duplicateCount}건</li>
              {preview.carriedOver !== null && (
                <li>
                  시작 전 잔액 {formatWon(preview.carriedOver)}을
                  &ldquo;이월&rdquo; 기록으로 함께 넣습니다
                </li>
              )}
              <li>
                거래내역의 마지막 잔액 {formatWon(preview.closingBalance)}
              </li>
            </ul>
            {preview.ledgerDifference !== 0 && (
              <p role="alert" className="text-red-600">
                첫 거래 직전의 통장 잔액이 장부보다{" "}
                {formatWon(Math.abs(preview.ledgerDifference))}{" "}
                {preview.ledgerDifference > 0 ? "많습니다" : "적습니다"}. 그 전
                기록이 빠졌거나 틀렸을 수 있습니다.
              </p>
            )}
            <div>
              <Button
                type="button"
                disabled={changes === 0 || importStatement.isPending}
                onClick={handleApply}
              >
                {importStatement.isPending
                  ? "가져오는 중…"
                  : changes === 0
                    ? "가져올 새 거래가 없습니다"
                    : `${changes}건 가져오기`}
              </Button>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">미리보기</h2>
            <p className="text-sm text-neutral-500">
              분류는 메모를 보고 추측한 것입니다. 가져온 뒤 기록마다 고칠 수
              있습니다.
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>거래일시</TableHead>
                  <TableHead className="text-right">금액</TableHead>
                  <TableHead>내용</TableHead>
                  <TableHead>메모</TableHead>
                  <TableHead>분류</TableHead>
                  <TableHead>결과</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {preview.rows.map((row, index) => (
                  // 같은 초에 같은 금액이 있을 수 있어 순서를 함께 쓴다. 목록은 바뀌지 않는다
                  <TableRow key={`${row.transactionAt}-${index}`}>
                    <TableCell className="whitespace-nowrap tabular-nums">
                      {formatTransactionAt(row.transactionAt)}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap tabular-nums">
                      {formatWon(
                        row.type === "INCOME" ? row.amount : -row.amount,
                      )}
                    </TableCell>
                    <TableCell>{row.counterparty}</TableCell>
                    <TableCell className="min-w-40">
                      {row.description}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {row.categoryName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {STATUS_LABELS[row.status]}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        </>
      )}
    </div>
  );
};
