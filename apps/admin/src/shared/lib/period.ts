import {
  addDays,
  format,
  startOfMonth,
  startOfYear,
  subMonths,
} from "date-fns";

/**
 * 회계·출석 화면이 함께 쓰는 기간 계산.
 *
 * 서버는 `YYYY-MM-DD` 를 양 끝 포함으로 받는다. 운영진이 보는 날짜 그대로 쓰도록
 * 브라우저의 지역 날짜로 만든다 (`toISOString()` 은 UTC 라 하루가 밀릴 수 있다).
 */
export type Period = { from: string; to: string };

export type PeriodPreset =
  | "thisMonth"
  | "last3Months"
  | "last6Months"
  | "thisSemester"
  | "thisYear";

export const PERIOD_PRESET_LABELS: Record<PeriodPreset, string> = {
  thisMonth: "이번 달",
  last3Months: "최근 3개월",
  last6Months: "최근 6개월",
  thisSemester: "이번 학기",
  thisYear: "올해",
};

const toDateString = (date: Date) => format(date, "yyyy-MM-dd");

/** 1학기는 3월, 2학기는 9월에 시작한다. 1·2월은 지난해 2학기에 든다 */
const startOfSemester = (today: Date) => {
  const year = today.getFullYear();
  const month = today.getMonth();
  if (month < 2) return new Date(year - 1, 8, 1);
  return new Date(year, month < 8 ? 2 : 8, 1);
};

/** 오늘까지 꼭 N개월. 12월 30일의 최근 3개월은 10월 1일부터다 */
const startOfLastMonths = (months: number) => (today: Date) =>
  addDays(subMonths(today, months), 1);

const PRESET_START: Record<PeriodPreset, (today: Date) => Date> = {
  thisMonth: startOfMonth,
  last3Months: startOfLastMonths(3),
  last6Months: startOfLastMonths(6),
  thisSemester: startOfSemester,
  thisYear: startOfYear,
};

/** 시작일부터 오늘까지. `today` 는 테스트에서 고정하려고 받는다 */
export const presetPeriod = (
  preset: PeriodPreset,
  today: Date = new Date(),
): Period => ({
  from: toDateString(PRESET_START[preset](today)),
  to: toDateString(today),
});

/** 서버의 `MAX_PERIOD_MONTHS` 와 같은 값 */
export const MAX_PERIOD_MONTHS = 120;

/** 서버로 보내기 전에 걸러 낼 기간 오류. 없으면 null */
export const validatePeriod = ({ from, to }: Period): string | null => {
  if (!from || !to) return "시작일과 종료일을 모두 고르세요.";
  if (from > to) return "시작일은 종료일보다 늦을 수 없습니다.";

  const [fromYear, fromMonth] = from.split("-").map(Number);
  const [toYear, toMonth] = to.split("-").map(Number);
  const months = (toYear - fromYear) * 12 + (toMonth - fromMonth) + 1;
  if (months > MAX_PERIOD_MONTHS) {
    return `한 번에 ${MAX_PERIOD_MONTHS}개월까지 조회할 수 있습니다.`;
  }

  return null;
};

/** 주소의 `?from&to`. 없거나 잘못됐으면 이번 학기로 본다 */
export type PeriodSearch = Partial<Period>;

export const parsePeriodSearch = (
  search: Record<string, unknown>,
): PeriodSearch => {
  const { from, to } = search;
  return typeof from === "string" &&
    typeof to === "string" &&
    [from, to].every((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
    ? { from, to }
    : {};
};

export const periodFromSearch = ({ from, to }: PeriodSearch): Period =>
  from && to ? { from, to } : presetPeriod("thisSemester");
