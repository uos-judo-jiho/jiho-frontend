import type { RosterCandidate, RosterMember } from "../api";

const month = (date: string) => date.slice(0, 7).replace("-", ".");

/** "40기 · 24학번" */
export const identityLabel = ({
  generation,
  entryYear,
}: {
  generation: number | null;
  entryYear: number | null;
}) =>
  [
    generation !== null && `${generation}기`,
    entryYear !== null && `${String(entryYear).padStart(2, "0")}학번`,
  ]
    .filter(Boolean)
    .join(" · ");

/** "훈련 18회 (2022.03~2024.11)" */
export const attendanceLabel = ({
  sessionCount,
  firstAttendedAt,
  lastAttendedAt,
}: Pick<
  RosterMember,
  "sessionCount" | "firstAttendedAt" | "lastAttendedAt"
>) => {
  if (!firstAttendedAt || !lastAttendedAt) return "훈련 기록 없음";
  const [from, to] = [month(firstAttendedAt), month(lastAttendedAt)];
  return `훈련 ${sessionCount}회 (${from === to ? from : `${from}~${to}`})`;
};

/** 이름 말고 무엇이 같은지 */
export const evidenceLabel = (candidate: RosterCandidate) =>
  [
    candidate.sameGeneration && "기수 같음",
    candidate.sameEntryYear && "입학연도 같음",
  ]
    .filter(Boolean)
    .join(" · ") || "이름만 같음";

/** 이 회원과 같은 사람일 수 있는 명부의 사람 */
export const matchesFor = (
  roster: RosterMember[] | undefined,
  userId: number,
) =>
  (roster ?? []).flatMap((person) => {
    const candidate = person.candidates.find(({ user }) => user.id === userId);
    return candidate ? [{ person, candidate }] : [];
  });

/** 빈 칸은 모른다는 뜻의 null, 숫자가 아니거나 범위를 벗어나면 undefined */
export const parseOptionalNumber = (
  text: string,
  { min, max }: { min: number; max: number },
): number | null | undefined => {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  if (!/^\d+$/.test(trimmed)) return undefined;
  const value = Number(trimmed);
  return value >= min && value <= max ? value : undefined;
};
