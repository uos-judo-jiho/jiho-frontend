/**
 * 로그인 · 회원가입 화면을 앱들이 함께 쓰는 패키지.
 *
 * 라우터는 `@tanstack/react-router`(peer)에만 기대므로, TanStack Router 를
 * 쓰는 앱(SPA · Start 모두)이면 어디서든 마운트할 수 있다.
 * 앱은 `AUTH_PATHS` 의 경로("/login" · "/register")에 라우트를 두고,
 * 로그인 라우트는 `redirectTo` 를 search 에서 읽어 `<LoginPage redirectTo />` 로 넘긴다.
 *
 * 스타일은 Tailwind 클래스라 앱 CSS 에서 `@import "@packages/auth/style.css";` 로
 * 가져온다. (그 파일의 `@source` 가 패키지 소스를 스캔한다)
 */
export { LoginPage } from "./features/login";
export { Register } from "./features/register";
export { AUTH_PATHS } from "./shared/config/paths";
export { resolveRedirectUrl } from "./shared/lib/redirect-url";
export {
  getRateLimit,
  RATE_LIMITED,
  type RateLimit,
} from "./shared/lib/rate-limit";
