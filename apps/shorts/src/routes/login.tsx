import { LoginPage } from "@packages/auth";
import { createFileRoute } from "@tanstack/react-router";

type LoginSearch = {
  /** 로그인 후 돌아갈 경로. (shared/api/client.ts 의 401 처리가 붙인다) */
  redirectTo?: string;
};

// 로그인/회원가입은 공유 패키지(@packages/auth) 페이지를 shorts 서브도메인에서 직접 서빙한다.
export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirectTo:
      typeof search.redirectTo === "string" ? search.redirectTo : undefined,
  }),
  component: LoginRoute,
});

function LoginRoute() {
  const { redirectTo } = Route.useSearch();
  return <LoginPage redirectTo={redirectTo} />;
}
