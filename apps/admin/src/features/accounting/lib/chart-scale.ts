/**
 * 0 을 반드시 포함하는 축 눈금. 1·2·5 × 10ⁿ 간격으로 끊어 읽기 쉬운 숫자만 나온다.
 * 값이 모두 0 이어도 축을 그릴 수 있게 최소 한 칸은 만든다.
 */
export const niceTicks = (values: number[], count = 4): number[] => {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const rough = (max - min || 1) / count;
  const base = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(
    1,
    base * ([1, 2, 5].find((m) => m * base >= rough) ?? 10),
  );

  const first = Math.floor(min / step);
  const last = Math.max(Math.ceil(max / step), first + 1);
  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step);
};
