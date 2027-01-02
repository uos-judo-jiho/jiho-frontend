import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { Suspense } from "react";

import { RouterUrl } from "@/app/routers/router-url";
import Loading from "@/components/common/Skeletons/Loading";
import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { ensureMe } from "@/shared/auth/ensure-me";

export const Route = createFileRoute("/_auth")({
  beforeLoad: async ({ context, location }) => {
    const me = await ensureMe(context.queryClient);

    if (!me) {
      throw redirect({ to: "/login", search: { redirectTo: location.href } });
    }

    // 운영진이 정한 비밀번호가 계속 쓰이지 않게, 새로 정하기 전에는 다른 화면을 열지 않는다
    if (
      me.user.mustChangePassword &&
      location.pathname !== RouterUrl.마이페이지.비밀번호변경
    ) {
      throw redirect({ to: RouterUrl.마이페이지.비밀번호변경 });
    }

    // 자식 라우트의 beforeLoad 가 context.me 로 권한을 확인한다.
    return { me };
  },
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <AuthenticatedLayout>
      {/* 페이지들이 useSuspenseQuery 를 쓰므로 경계가 필요하다
          (기존 ProtectedRoute 가 감싸주던 자리) */}
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </AuthenticatedLayout>
  );
}
