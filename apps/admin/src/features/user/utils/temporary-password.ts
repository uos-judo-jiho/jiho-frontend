/** 말로 불러 줘도 헷갈리지 않게 0/o, 1/l/i 는 뺀다 */
const LETTERS = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";

const pick = (from: string) => {
  // 나머지 연산으로 앞쪽 글자가 더 자주 나오지 않게 남는 값은 버린다
  const limit = 256 - (256 % from.length);
  for (;;) {
    const [value] = crypto.getRandomValues(new Uint8Array(1));
    if (value < limit) return from[value % from.length];
  }
};

const repeat = (from: string, length: number) =>
  Array.from({ length }, () => pick(from)).join("");

/** 예: `hkwm-7342-tqzb`. 서버 규칙(8자 이상, 숫자 포함)을 늘 지킨다 */
export const createTemporaryPassword = () =>
  [repeat(LETTERS, 4), repeat(DIGITS, 4), repeat(LETTERS, 4)].join("-");
