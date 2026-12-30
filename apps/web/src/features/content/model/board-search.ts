/** 서버가 받는 검색어 길이 */
export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_MAX_LENGTH = 50;

export type BoardSearch = { q?: string | undefined };

/**
 * 게시판 목록 주소의 `?q=`. 서버가 받지 않을 검색어면 없는 것으로 보고 목록을 그린다.
 *
 * 라우터가 `?q=2026` 을 숫자로 읽으므로 숫자도 받는다. 라우터는 검증 전 값 위에 결과를
 * 덮어쓰므로, 버릴 때도 `q` 를 빼지 말고 undefined 로 적어야 한다.
 */
export const parseBoardSearch = (
  search: Record<string, unknown>,
): BoardSearch => {
  const { q } = search;
  if (typeof q !== "string" && typeof q !== "number") {
    return { q: undefined };
  }
  const text = String(q).trim();
  return text.length >= SEARCH_MIN_LENGTH && text.length <= SEARCH_MAX_LENGTH
    ? { q: text }
    : { q: undefined };
};

export type TextPart = { text: string; matched: boolean };

/** 검색어의 단어가 나온 자리에서 글을 자른다 */
export const splitByMatch = (text: string, q: string): TextPart[] => {
  const words = q
    .split(/\s+/)
    .filter(Boolean)
    // 긴 단어가 먼저 맞아야 "승급심사" 가 "승급" 에서 끊기지 않는다
    .sort((a, b) => b.length - a.length)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) {
    return [{ text, matched: false }];
  }

  // 괄호로 묶어 나누면 홀수 번째가 맞은 부분이다
  return text
    .split(new RegExp(`(${words.join("|")})`, "gi"))
    .map((part, i) => ({ text: part, matched: i % 2 === 1 }))
    .filter((part) => part.text !== "");
};
