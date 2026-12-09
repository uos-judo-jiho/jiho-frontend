/** 서버가 요청 횟수 제한(429)을 알릴 때 붙이는 code. (api#95) */
export const RATE_LIMITED = "RATE_LIMITED";

/** `Retry-After` 를 읽지 못했을 때 쓰는 대기 시간(초). */
const DEFAULT_RETRY_AFTER = 60;

export type RateLimit = {
  /** 다시 시도할 수 있을 때까지 남은 초. */
  retryAfter: number;
  /** 서버가 내려준 안내 문구. */
  message?: string;
};

type ErrorWithResponse = {
  response?: {
    status?: number;
    data?: { code?: string; message?: string };
    headers?: unknown;
  };
};

const readHeader = (headers: unknown, name: string): unknown => {
  if (!headers || typeof headers !== "object") return undefined;
  // AxiosHeaders 는 get() 을, 평범한 객체는 소문자 키를 쓴다.
  const getter = (headers as { get?: (key: string) => unknown }).get;
  if (typeof getter === "function") return getter.call(headers, name);
  return (headers as Record<string, unknown>)[name.toLowerCase()];
};

/** `Retry-After` 는 초(`120`) 또는 HTTP 날짜일 수 있다. */
const parseRetryAfter = (value: unknown, now: number): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.ceil(value));
  }
  if (typeof value !== "string" || !value.trim()) return null;
  if (/^\d+$/.test(value.trim())) return Number(value.trim());
  const date = Date.parse(value);
  return Number.isNaN(date)
    ? null
    : Math.max(0, Math.ceil((date - now) / 1000));
};

/**
 * 요청 횟수 제한(429 RATE_LIMITED) 응답이면 대기 시간을 돌려준다. 아니면 null.
 *
 * - 분기는 `code` 로만 한다. message 문자열은 바뀔 수 있다.
 * - 다른 origin 의 API 를 부르는 앱은 서버가 `Access-Control-Expose-Headers` 로
 *   `Retry-After` 를 열어 주지 않으면 헤더를 읽을 수 없다. 그때는 60초로 본다.
 */
export const getRateLimit = (
  error: unknown,
  now: number = Date.now(),
): RateLimit | null => {
  const response = (error as ErrorWithResponse | null)?.response;
  if (response?.data?.code !== RATE_LIMITED) return null;

  return {
    retryAfter:
      parseRetryAfter(readHeader(response.headers, "Retry-After"), now) ??
      DEFAULT_RETRY_AFTER,
    message: response.data.message,
  };
};
