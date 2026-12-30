/**
 * 한국 시간으로 올해. 서버(UTC)와 브라우저가 각자의 시간대로 계산하면 1월 1일
 * 0시부터 9시까지 서로 다른 해를 그려 하이드레이션이 어긋난다.
 */
export const koreanYear = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Seoul",
    year: "numeric",
  }).format(now);
