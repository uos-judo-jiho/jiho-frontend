import { Link } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import { PeriodPicker } from "@/components/common/PeriodPicker";
import { AttendanceTable, useAttendance } from "@/features/attendance";
import { type Period, validatePeriod } from "@/shared/lib/period";
import { cn } from "@/shared/lib/utils";

type AttendancePageProps = {
  period: Period;
  onPeriodChange: (period: Period) => void;
};

/** 훈련일지의 참여 인원으로 낸 기간 출석 현황 */
export const AttendancePage = ({
  period,
  onPeriodChange,
}: AttendancePageProps) => {
  const enabled = validatePeriod(period) === null;
  const { data, isError, isPlaceholderData } = useAttendance(period, {
    enabled,
  });

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-xl font-bold">출석 현황</h1>
      <PeriodPicker value={period} onChange={onPeriodChange} />

      {enabled &&
        (isError ? (
          <p className="text-sm text-red-600">
            출석을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
          </p>
        ) : !data ? (
          <p className="text-sm text-neutral-500">불러오는 중…</p>
        ) : (
          <div
            aria-busy={isPlaceholderData}
            className={cn(
              "flex flex-col gap-6 transition-opacity",
              isPlaceholderData && "opacity-60",
            )}
          >
            <ul className="flex flex-col gap-1 text-sm text-neutral-600">
              <li>
                훈련{" "}
                <strong className="text-neutral-900">
                  {data.sessionCount}회
                </strong>
              </li>
              {data.unrecordedSessionCount > 0 && (
                <li>
                  참여 인원을 적지 않은 훈련일지 {data.unrecordedSessionCount}
                  건은 출석률에서 뺐습니다.
                </li>
              )}
              {data.unlinkedCount > 0 && (
                <li>
                  회원 계정과 연결되지 않은 참여 {data.unlinkedCount}건은 아래에
                  없습니다.{" "}
                  <Link to={RouterUrl.부원명부} className="underline">
                    부원 명부에서 연결하기
                  </Link>
                </li>
              )}
            </ul>
            <AttendanceTable members={data.members} period={period} />
          </div>
        ))}
    </div>
  );
};
