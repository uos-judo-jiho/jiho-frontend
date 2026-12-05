/**
 * 광고 성과 화면의 기간 계산.
 *
 * 서버는 날짜를 `YYYY-MM-DD` 문자열로 받고 DB 시간대(KST) 기준으로 자른다.
 * 운영진도 KST 에서 보므로 브라우저의 지역 날짜를 그대로 쓴다 — `toISOString()`
 * 은 UTC 라 자정 무렵에 하루가 밀린다.
 */

const pad = (value: number) => String(value).padStart(2, "0");

export const toDateString = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

export type StatsRange = { from: string; to: string };

export type StatsPreset = "7d" | "30d" | "90d" | "thisMonth" | "lastMonth";

export const STATS_PRESET_LABELS: Record<StatsPreset, string> = {
  "7d": "최근 7일",
  "30d": "최근 30일",
  "90d": "최근 90일",
  thisMonth: "이번 달",
  lastMonth: "지난 달",
};

/** 오늘을 포함한 기간. `today` 는 테스트에서 고정하려고 받는다 */
export const presetRange = (
  preset: StatsPreset,
  today: Date = new Date(),
): StatsRange => {
  switch (preset) {
    case "7d":
    case "30d":
    case "90d": {
      const days = Number.parseInt(preset, 10);
      return {
        from: toDateString(addDays(today, -(days - 1))),
        to: toDateString(today),
      };
    }
    case "thisMonth":
      return {
        from: toDateString(new Date(today.getFullYear(), today.getMonth(), 1)),
        to: toDateString(today),
      };
    case "lastMonth":
      return {
        from: toDateString(
          new Date(today.getFullYear(), today.getMonth() - 1, 1),
        ),
        to: toDateString(new Date(today.getFullYear(), today.getMonth(), 0)),
      };
  }
};

/** 서버의 `AD_STATS_MAX_RANGE_DAYS` 와 같은 값 */
export const STATS_MAX_RANGE_DAYS = 366;

/** 서버로 보내기 전에 걸러 낼 기간 오류. 없으면 null */
export const validateRange = ({ from, to }: StatsRange): string | null => {
  if (!from || !to) return "시작일과 종료일을 모두 고르세요.";
  if (from > to) return "시작일은 종료일보다 늦을 수 없습니다.";

  const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
  if (days > STATS_MAX_RANGE_DAYS) {
    return `한 번에 ${STATS_MAX_RANGE_DAYS}일까지 조회할 수 있습니다.`;
  }

  return null;
};

/** 클릭률 표기. 노출이 없으면 비율이 의미 없으므로 대시 */
export const formatCtr = (ctr: number | null | undefined) =>
  ctr === null || ctr === undefined ? "–" : `${ctr.toFixed(2)}%`;

export const formatCount = (value: number) => value.toLocaleString("ko-KR");
