/** "2026-12-04" → "2026년 12월 4일" */
export const formatDay = (dateTime: string) => {
  const [year, month, day] = dateTime.slice(0, 10).split("-").map(Number);
  return `${year}년 ${month}월 ${day}일`;
};
