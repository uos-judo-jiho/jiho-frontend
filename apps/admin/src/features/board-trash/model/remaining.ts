const DAY_MS = 24 * 60 * 60 * 1000;

/** 완전히 지워지기까지 남은 기간 */
export const remainingLabel = (purgeAt: string, now: Date = new Date()) => {
  const days = (Date.parse(purgeAt) - now.getTime()) / DAY_MS;
  return days < 1
    ? "곧 완전히 삭제됩니다"
    : `${Math.round(days)}일 뒤 완전히 삭제됩니다`;
};
