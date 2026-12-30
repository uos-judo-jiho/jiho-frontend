import { Link } from "@tanstack/react-router";

import { PeriodPicker } from "@/components/common/PeriodPicker";
import { Button } from "@/components/ui/button";
import {
  AuditFilters,
  AuditLogList,
  type AuditSearch,
  useAuditLogs,
} from "@/features/audit";
import { type Period, presetPeriod, validatePeriod } from "@/shared/lib/period";
import { cn } from "@/shared/lib/utils";

type AuditLogPageProps = {
  search: AuditSearch;
  onSearchChange: (search: AuditSearch) => void;
};

/** 주소에 기간이 없으면 최근 3개월 */
const periodOf = ({ from, to }: AuditSearch): Period =>
  from && to ? { from, to } : presetPeriod("last3Months");

/** 관리자 작업의 변경 이력. 대상 하나를 골라 오면 기간과 상관없이 그 대상의 이력을 모두 본다 */
export const AuditLogPage = ({ search, onSearchChange }: AuditLogPageProps) => {
  const { actorId, targetType, targetId } = search;
  const single = targetId !== undefined;
  const period = periodOf(search);
  const enabled = single || validatePeriod(period) === null;

  const {
    data: logs,
    isError,
    isPlaceholderData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useAuditLogs(
    single ? { targetType, targetId } : { ...period, actorId, targetType },
    { enabled },
  );

  return (
    <div className="flex flex-col gap-6">
      {single ? (
        <div className="flex flex-col gap-2">
          <Link
            to="/audit-logs"
            className="text-sm text-neutral-500 hover:text-neutral-800"
          >
            ← 전체 변경 이력
          </Link>
          <h1 className="text-xl font-bold [overflow-wrap:anywhere]">
            {logs?.[0]?.targetLabel && !isPlaceholderData
              ? `${logs[0].targetLabel} 변경 이력`
              : "변경 이력"}
          </h1>
        </div>
      ) : (
        <>
          <h1 className="text-xl font-bold">변경 이력</h1>
          <PeriodPicker
            value={period}
            onChange={(next) => onSearchChange({ ...search, ...next })}
          />
          <AuditFilters
            value={search}
            onChange={(patch) => onSearchChange({ ...search, ...patch })}
          />
        </>
      )}

      {enabled &&
        (isError && !logs ? (
          <p className="text-sm text-red-600">
            이력을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
          </p>
        ) : !logs ? (
          <p className="text-sm text-neutral-500">불러오는 중…</p>
        ) : logs.length === 0 ? (
          <p className="text-sm text-neutral-500">
            {single
              ? "남은 이력이 없습니다. 이력을 남기기 시작하기 전의 작업일 수 있습니다."
              : "이 조건에 맞는 이력이 없습니다."}
          </p>
        ) : (
          <div
            aria-busy={isPlaceholderData}
            className={cn(
              "flex flex-col gap-4 transition-opacity",
              isPlaceholderData && "opacity-60",
            )}
          >
            <AuditLogList logs={logs} hideTarget={single} />
            {hasNextPage && (
              <Button
                type="button"
                variant="outline"
                disabled={isFetchingNextPage}
                onClick={() => fetchNextPage()}
              >
                {isFetchingNextPage ? "불러오는 중…" : "더보기"}
              </Button>
            )}
          </div>
        ))}
    </div>
  );
};
