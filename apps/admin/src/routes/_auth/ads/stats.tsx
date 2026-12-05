import { createFileRoute } from "@tanstack/react-router";

import { AdsStatsPage } from "@/pages/ads-stats-page";
import { RootOnly, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/ads/stats")({
  // 상품 관리(`ads/index.tsx`)·사이드바·서버와 같은 RootOnly 조건
  beforeLoad: ({ context }) => requireRole(context.me, RootOnly),
  staticData: { title: "제휴 광고 성과" },
  component: AdsStatsPage,
});
