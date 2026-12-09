import { v2Admin } from "@packages/api";
import { getRateLimit } from "@packages/auth";
import { v2AdminModel } from "@packages/api/model";
import type { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export type Me = v2AdminModel.GetMyProfileResponse;

const meQueryOptions = () =>
  v2Admin.getGetMyProfileQueryOptions({
    axios: { withCredentials: true },
    query: { retry: false },
  });

/** refresh 가 이보다 짧게 막혔으면 기다렸다가 한 번 더 시도한다. (초) */
const MAX_INLINE_WAIT = 3;

/**
 * 세션은 유효한데 요청 횟수 제한(429)에 잠깐 걸린 상태.
 * 로그아웃이 아니므로 로그인 화면이 아니라 오류 화면에서 새로고침을 안내한다.
 */
export class RateLimitedError extends Error {
  readonly retryAfter: number;

  constructor(retryAfter: number) {
    super(
      `요청이 많아 잠시 막혔습니다. ${retryAfter}초 뒤에 새로고침해 주세요. (로그인은 유지됩니다)`,
    );
    this.name = "RateLimitedError";
    this.retryAfter = retryAfter;
  }
}

const wait = (seconds: number) =>
  new Promise((resolve) => setTimeout(resolve, seconds * 1000));

const isUnauthorized = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 401;

/**
 * orval 설정이 `shouldExportHttpClient: false` 라 refresh 요청 함수가 직접
 * 노출되지 않는다. mutation options 안에 들어 있는 mutationFn 을 꺼내 쓴다.
 */
const refreshToken = async (queryClient: QueryClient) => {
  const { mutationFn, mutationKey } =
    v2Admin.getAdminRefreshTokenMutationOptions({
      axios: { withCredentials: true },
    });

  if (!mutationFn) {
    throw new Error("refresh mutationFn 을 찾을 수 없습니다.");
  }

  // 훅 밖에서 직접 호출하므로 mutation 컨텍스트를 직접 만들어 넘긴다.
  await mutationFn(undefined, {
    client: queryClient,
    meta: undefined,
    mutationKey,
  });
};

/**
 * 라우트 beforeLoad 에서 쓰는 인증 확인.
 *
 * me 조회가 401 이면 refresh 를 한 번만 시도하고 다시 조회한다.
 * 끝내 실패하면 null 을 돌려주고, 어디로 보낼지는 호출한 라우트가 정한다.
 * refresh 가 요청 횟수 제한(429)에 걸리면 null 대신 RateLimitedError 를 던진다.
 * 결과는 queryClient 에 그대로 남아 화면의 useGetMyProfile* 훅이
 * 같은 캐시를 재사용한다.
 */
export const ensureMe = async (
  queryClient: QueryClient,
): Promise<Me | null> => {
  try {
    const response = await queryClient.ensureQueryData(meQueryOptions());
    return response.data;
  } catch (error) {
    if (!isUnauthorized(error)) {
      return null;
    }
  }

  try {
    await refreshToken(queryClient);
  } catch (error) {
    // 429 는 세션이 살아 있는데 잠깐 막힌 것이다 — 로그아웃으로 처리하지 않는다.
    // (여러 탭에서 토큰이 동시에 만료되면 refresh 60회/분 한도에 걸릴 수 있다)
    const rateLimit = getRateLimit(error);
    if (!rateLimit) return null;
    if (rateLimit.retryAfter > MAX_INLINE_WAIT) {
      throw new RateLimitedError(rateLimit.retryAfter);
    }
    await wait(rateLimit.retryAfter);
    try {
      await refreshToken(queryClient);
    } catch (retryError) {
      const again = getRateLimit(retryError);
      if (again) throw new RateLimitedError(again.retryAfter);
      return null;
    }
  }

  // refresh 로 쿠키가 갱신됐으니 실패로 캐시된 me 를 버리고 다시 받는다.
  queryClient.removeQueries({ queryKey: v2Admin.getGetMyProfileQueryKey() });

  try {
    const response = await queryClient.ensureQueryData(meQueryOptions());
    return response.data;
  } catch {
    return null;
  }
};
