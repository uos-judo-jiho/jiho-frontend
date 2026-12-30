import type { AttendanceMember } from "../api";

export type MemberSort = "most" | "least" | "name";

export const MEMBER_SORT_LABELS: Record<MemberSort, string> = {
  most: "많이 나온 순",
  least: "적게 나온 순",
  name: "이름순",
};

export type MemberFilter = {
  /** null 이면 전체 기수 */
  generation: number | null;
  includeGraduates: boolean;
  sort: MemberSort;
};

const byName = (a: AttendanceMember, b: AttendanceMember) =>
  (a.user.name ?? "").localeCompare(b.user.name ?? "", "ko");

const COMPARE: Record<
  MemberSort,
  (a: AttendanceMember, b: AttendanceMember) => number
> = {
  most: (a, b) => b.count - a.count || byName(a, b),
  least: (a, b) => a.count - b.count || byName(a, b),
  name: byName,
};

export const selectMembers = (
  members: AttendanceMember[],
  { generation, includeGraduates, sort }: MemberFilter,
) =>
  members
    .filter(
      ({ user }) =>
        (includeGraduates || !user.graduated) &&
        (generation === null || user.generation === generation),
    )
    .sort(COMPARE[sort]);

/** 목록에 있는 기수. 최근 기수가 먼저 온다 */
export const generationsOf = (members: AttendanceMember[]) =>
  [...new Set(members.map(({ user }) => user.generation))]
    .filter((generation) => generation !== null)
    .sort((a, b) => b - a);

export const formatRate = (rate: number) => `${Math.round(rate * 100)}%`;
