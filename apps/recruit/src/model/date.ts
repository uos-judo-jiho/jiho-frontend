const format = (options: Intl.DateTimeFormatOptions) => (iso: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    ...options,
  }).format(new Date(iso));

/** 3월 14일 (일) */
export const formatDay = format({
  month: "long",
  day: "numeric",
  weekday: "short",
});

/** 3월 14일 (일) 23:59 */
export const formatDayTime = format({
  month: "long",
  day: "numeric",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
