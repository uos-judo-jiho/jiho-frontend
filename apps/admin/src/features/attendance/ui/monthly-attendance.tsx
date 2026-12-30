import type { UserAttendance } from "../api";

/** 월별 출석. 회색 막대가 그 달의 훈련 전체, 채운 부분이 나온 횟수다 */
export const MonthlyAttendance = ({
  months,
}: {
  months: UserAttendance["months"];
}) => (
  <section className="flex flex-col gap-3">
    <h2 className="text-lg font-semibold">월별 출석</h2>
    <ul className="flex max-w-xl flex-col gap-2">
      {months.map(({ month, count, sessionCount }) => (
        <li
          key={month}
          className="grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-3 text-sm tabular-nums"
        >
          <span className="text-neutral-600">{month.replace("-", ".")}</span>
          <span aria-hidden className="h-2.5 rounded-full bg-gray-200">
            <span
              className="block h-full rounded-full bg-neutral-800"
              style={{
                width: sessionCount ? `${(count / sessionCount) * 100}%` : 0,
              }}
            />
          </span>
          <span className="text-right">
            {count} / {sessionCount}회
          </span>
        </li>
      ))}
    </ul>
  </section>
);
