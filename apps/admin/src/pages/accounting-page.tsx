import { DatePicker } from "@packages/jds/ui";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  CategoryBreakdown,
  MonthlyTrend,
  type Period,
  PERIOD_PRESET_LABELS,
  type PeriodPreset,
  presetPeriod,
  readBlobErrorMessage,
  SummaryCards,
  useAccountingSummary,
  useExportAccountingCsv,
  validatePeriod,
} from "@/features/accounting";
import { cn } from "@/shared/lib/utils";

/** 회계 결산: 기간 합계·잔액, 월별 추이, 분류별 지출, CSV 내보내기 */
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
  const exportCsv = useExportAccountingCsv();

  const isStale = monthly.isPlaceholderData || byCategory.isPlaceholderData;

  const handleExport = () =>
    exportCsv.mutate(period, {
      onError: async (error) => {
        toast.error(
          await readBlobErrorMessage(error, "CSV 를 내려받지 못했습니다."),
        );
      },
    });

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <h1 className="text-xl font-bold">회계 결산</h1>
        <p className="text-sm text-neutral-600">
          기간 안의 수입·지출과 잔액입니다. 시작일과 종료일을 모두 포함하며,
          삭제된 기록은 빠집니다.
        </p>
        <p className="text-xs text-neutral-500">
          잔액은 등록된 모든 기록을 더한 값입니다. 기록을 시작하기 전의 잔액은
          &ldquo;이월&rdquo; 수입 기록으로 넣어야 맞습니다.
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
            disabled={!enabled || exportCsv.isPending}
            onClick={handleExport}
          >
            <Download aria-hidden />
            {exportCsv.isPending ? "내려받는 중…" : "CSV 내보내기"}
          </Button>
        </div>

        {periodError && <p className="text-sm text-red-600">{periodError}</p>}
      </section>

      {enabled &&
        (monthly.isError || byCategory.isError ? (
          <p className="text-sm text-red-600">
            결산을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
          </p>
        ) : !monthly.data || !byCategory.data ? (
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
          </div>
        ))}
    </div>
  );
};
