import { createFileRoute, redirect } from "@tanstack/react-router";

// 예전 <Route path="*"> 처럼 모르는 경로는 피드로 보낸다. (PWA start_url 도 "/")
export const Route = createFileRoute("/$")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
