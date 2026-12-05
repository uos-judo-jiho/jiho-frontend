import { createFileRoute } from "@tanstack/react-router";

import { AdProductNewPage } from "@/pages/ad-product-edit-page";
import { RootOnly, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/ads/new")({
  beforeLoad: ({ context }) => requireRole(context.me, RootOnly),
  staticData: { title: "새 광고 상품 등록" },
  component: AdProductNewPage,
});
