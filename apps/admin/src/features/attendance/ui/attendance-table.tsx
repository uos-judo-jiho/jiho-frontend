import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { RouterUrl } from "@/app/routers/router-url";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Period } from "@/shared/lib/period";

import type { AttendanceMember } from "../api";
import {
  formatRate,
  generationsOf,
  MEMBER_SORT_LABELS,
  type MemberFilter,
  type MemberSort,
  selectMembers,
} from "../model/members";

const SELECT_CLASS =
  "border-input h-9 rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

type AttendanceTableProps = { members: AttendanceMember[]; period: Period };

/** 회원별 출석. 이름을 누르면 같은 기간의 상세로 간다 */
export const AttendanceTable = ({ members, period }: AttendanceTableProps) => {
  const [filter, setFilter] = useState<MemberFilter>({
    generation: null,
    includeGraduates: false,
    sort: "most",
  });
  const shown = selectMembers(members, filter);
  const update = (patch: Partial<MemberFilter>) =>
    setFilter((prev) => ({ ...prev, ...patch }));

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          회원별 출석{" "}
          <span className="text-sm font-normal text-neutral-500">
            {shown.length}명
          </span>
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-sm">
            <input
              type="checkbox"
              className="size-4"
              checked={filter.includeGraduates}
              onChange={(event) =>
                update({ includeGraduates: event.target.checked })
              }
            />
            졸업생 포함
          </label>
          <select
            aria-label="기수"
            className={SELECT_CLASS}
            value={filter.generation ?? ""}
            onChange={(event) =>
              update({
                generation: event.target.value
                  ? Number(event.target.value)
                  : null,
              })
            }
          >
            <option value="">전체 기수</option>
            {generationsOf(members).map((generation) => (
              <option key={generation} value={generation}>
                {generation}기
              </option>
            ))}
          </select>
          <select
            aria-label="정렬"
            className={SELECT_CLASS}
            value={filter.sort}
            onChange={(event) =>
              update({ sort: event.target.value as MemberSort })
            }
          >
            {Object.entries(MEMBER_SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-neutral-500">조건에 맞는 회원이 없습니다.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>이름</TableHead>
              <TableHead className="text-right whitespace-nowrap">
                출석
              </TableHead>
              <TableHead className="text-right whitespace-nowrap">
                출석률
              </TableHead>
              <TableHead className="hidden text-right sm:table-cell">
                마지막 출석
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map(({ user, count, rate, lastAttendedAt }) => (
              <TableRow key={user.id}>
                <TableCell className="whitespace-nowrap">
                  <Link
                    to={RouterUrl.출석.회원}
                    params={{ userId: String(user.id) }}
                    search={period}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {user.name ?? "이름 없음"}
                  </Link>
                  {user.generation !== null && (
                    <span className="ml-1.5 text-xs text-neutral-500">
                      {user.generation}기
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right whitespace-nowrap tabular-nums">
                  {count}회
                </TableCell>
                <TableCell className="text-right whitespace-nowrap tabular-nums">
                  {formatRate(rate)}
                </TableCell>
                <TableCell className="hidden text-right whitespace-nowrap tabular-nums sm:table-cell">
                  {lastAttendedAt?.replaceAll("-", ".") ?? "-"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
};
