import { DatePicker } from "@packages/jds/ui";
import { Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { RouterUrl } from "@/app/routers/router-url";
import { Button } from "@/components/ui/button";
import {
  CategoryBreakdown,
  type ExportFormat,
  MonthlyTrend,
  type Period,
  PERIOD_PRESET_LABELS,
  type PeriodPreset,
  presetPeriod,
  readBlobErrorMessage,
  RecordTable,
  SummaryCards,
  useAccountingRecords,
  useAccountingSummary,
  useExportAccounting,
  validatePeriod,
} from "@/features/accounting";
import { cn } from "@/shared/lib/utils";

/** 회계 결산: 기간 합계·잔액, 월별 추이, 분류별 지출, 기록 목록, 엑셀·CSV 내보내기 */
export const AccountingPage = () => {
  const [period, setPeriod] = useState<Period>(() =>
    presetPeriod("thisSemester"),
  );
  const periodError = validatePeriod(period);
  const enabled = periodError === null;

  const monthly = useAccountingSummary(
    { ...period, groupBy: "month" },
    { enabled },
  );
  const byCategory = useAccountingSummary(
    { ...period, groupBy: "category" },
    { enabled },
  );
  const records = useAccountingRecords(period, { enabled });
  const exportFile = useExportAccounting();

  const isStale =
    monthly.isPlaceholderData ||
    byCategory.isPlaceholderData ||
    records.isPlaceholderData;

  const handleExport = (format: ExportFormat) =>
    exportFile.mutate(
      { ...period, format },
      {
        onError: async (error) => {
          toast.error(
            await readBlobErrorMessage(error, "파일을 내려받지 못했습니다."),
          );
        },
      },
    );

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold">회계 결산</h1>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button asChild className="h-11 flex-1 sm:h-9 sm:flex-none">
              <Link to={RouterUrl.회계.작성}>기록 추가</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 flex-1 sm:h-9 sm:flex-none"
            >
              <Link to={RouterUrl.회계.가져오기}>거래내역 가져오기</Link>
            </Button>
          </div>
        </div>
        <p className="text-sm text-neutral-600">
          기간 안의 수입·지출과 잔액입니다. 시작일과 종료일을 모두 포함하며,
          삭제된 기록은 빠집니다.
        </p>
        <p className="text-xs text-neutral-500">
          잔액은 등록된 모든 기록을 더한 값입니다. 첫 거래내역을 가져오면 그
          전의 통장 잔액이 &ldquo;이월&rdquo; 기록으로 들어갑니다.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PERIOD_PRESET_LABELS) as PeriodPreset[]).map(
            (preset) => {
              const next = presetPeriod(preset);
              const selected =
                next.from === period.from && next.to === period.to;
              return (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={selected ? "default" : "outline"}
                  aria-pressed={selected}
                  onClick={() => setPeriod(next)}
                >
                  {PERIOD_PRESET_LABELS[preset]}
                </Button>
              );
            },
          )}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">시작일</span>
            <DatePicker
              value={period.from}
              max={period.to || undefined}
              onChange={(from) => setPeriod((prev) => ({ ...prev, from }))}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">종료일</span>
            <DatePicker
              value={period.to}
              min={period.from || undefined}
              onChange={(to) => setPeriod((prev) => ({ ...prev, to }))}
            />
          </label>
          <Button
            type="button"
            variant="outline"
            disabled={!enabled || exportFile.isPending}
            onClick={() => handleExport("xlsx")}
          >
            <Download aria-hidden />
            {exportFile.isPending ? "내려받는 중…" : "엑셀 내보내기"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!enabled || exportFile.isPending}
            onClick={() => handleExport("csv")}
          >
            CSV
          </Button>
        </div>

        {periodError && <p className="text-sm text-red-600">{periodError}</p>}
      </section>

      {enabled &&
        (monthly.isError || byCategory.isError || records.isError ? (
          <p className="text-sm text-red-600">
            결산을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
          </p>
        ) : !monthly.data || !byCategory.data || !records.data ? (
          <p className="text-sm text-neutral-500">불러오는 중…</p>
        ) : (
          <div
            aria-busy={isStale}
            className={cn(
              "flex flex-col gap-8 transition-opacity",
              isStale && "opacity-60",
            )}
          >
            <SummaryCards summary={monthly.data} />
            <MonthlyTrend summary={monthly.data} />
            <CategoryBreakdown summary={byCategory.data} />
            {/* 기간이 바뀌면 "더보기" 로 연 줄 수를 처음으로 되돌린다 */}
            <RecordTable
              key={`${period.from}:${period.to}`}
              records={records.data}
            />
          </div>
        ))}
    </div>
  );
};
