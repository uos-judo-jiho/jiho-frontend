import { AUTH_PATHS } from "#shared/config/paths";

/**
 * 로그인 후 돌아갈 경로를 정한다.
 *
 * - 같은 origin 의 경로만 따른다. 외부 URL 은 홈으로 바꿔 오픈 리다이렉트를 막는다.
 * - 로그인 · 회원가입으로 되돌아가는 값은 루프가 되므로 홈으로 바꾼다.
 * - 한 번 더 인코딩된 값(`%2Fadmin%3Fx%3D1`)도 받아준다.
 *
 * Start 의 `beforeLoad` 처럼 서버에서도 부를 수 있게 origin 을 인자로 받는다.
 * 서버에서 origin 을 모르면 상대 경로만 통과하고 절대 URL 은 전부 홈이 된다.
 */
export const resolveRedirectUrl = (
  redirectTo: string | null | undefined,
  origin: string = globalThis.location?.origin ?? "http://localhost",
): string => {
  if (!redirectTo) return AUTH_PATHS.home;

  let raw = redirectTo;
  if (!raw.startsWith("/")) {
    try {
      raw = decodeURIComponent(raw);
    } catch {
      return AUTH_PATHS.home;
    }
  }

  try {
    const url = new URL(raw, origin);
    if (url.origin !== new URL(origin).origin) return AUTH_PATHS.home;
    if (
      url.pathname === AUTH_PATHS.login ||
      url.pathname === AUTH_PATHS.register
    ) {
      return AUTH_PATHS.home;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return AUTH_PATHS.home;
  }
};
