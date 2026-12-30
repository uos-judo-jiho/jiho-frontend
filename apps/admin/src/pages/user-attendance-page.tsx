import { Link } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import { PeriodPicker } from "@/components/common/PeriodPicker";
import {
  formatRate,
  MonthlyAttendance,
  useUserAttendance,
} from "@/features/attendance";
import { type Period, validatePeriod } from "@/shared/lib/period";

type UserAttendancePageProps = {
  userId: number;
  period: Period;
  onPeriodChange: (period: Period) => void;
};

/** 회원 한 명의 월별 출석과 나온 훈련일지 */
export const UserAttendancePage = ({
  userId,
  period,
  onPeriodChange,
}: UserAttendancePageProps) => {
  const enabled = validatePeriod(period) === null;
  const { data, isError } = useUserAttendance(userId, period, { enabled });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Link
          to={RouterUrl.출석.현황}
          search={period}
          className="text-sm text-neutral-500 hover:text-neutral-800"
        >
          ← 출석 현황
        </Link>
        <h1 className="text-xl font-bold">
          {data ? `${data.user.name ?? "이름 없음"} 출석` : "회원 출석"}
        </h1>
      </div>
      <PeriodPicker value={period} onChange={onPeriodChange} />

      {enabled &&
        (isError ? (
          <p className="text-sm text-red-600">
            출석을 불러오지 못했습니다. 탈퇴한 회원일 수 있습니다.
          </p>
        ) : !data ? (
          <p className="text-sm text-neutral-500">불러오는 중…</p>
        ) : (
          <>
            <p className="text-2xl font-semibold tabular-nums">
              {data.count}회{" "}
              <span className="text-sm font-normal text-neutral-600">
                훈련 {data.sessionCount}회 중 {formatRate(data.rate)}
              </span>
            </p>
            <MonthlyAttendance months={data.months} />
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold">나온 훈련</h2>
              {data.sessions.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  이 기간에 나온 훈련이 없습니다.
                </p>
              ) : (
                <ul className="max-w-xl divide-y divide-gray-200 border-y border-gray-200">
                  {data.sessions.map(({ boardId, date, title }) => (
                    <li key={boardId}>
                      <Link
                        to={RouterUrl.훈련일지.상세({ id: boardId })}
                        className="flex gap-3 py-2.5 text-sm hover:bg-gray-100"
                      >
                        <span className="shrink-0 text-neutral-500 tabular-nums">
                          {date.replaceAll("-", ".")}
                        </span>
                        <span className="truncate">{title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ))}
    </div>
  );
};
