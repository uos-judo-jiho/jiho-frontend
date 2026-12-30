export const formatWon = (value: number) =>
  `${value.toLocaleString("ko-KR")}원`;

/** 차트 축처럼 좁은 곳에 쓰는 짧은 표기 (50만, 1.2억) */
export const formatWonShort = (value: number) => {
  const abs = Math.abs(value);
  const short = (unit: number) =>
    (value / unit).toLocaleString("ko-KR", { maximumFractionDigits: 1 });
  if (abs >= 100_000_000) return `${short(100_000_000)}억`;
  if (abs >= 10_000) return `${short(10_000)}만`;
  return value.toLocaleString("ko-KR");
};
