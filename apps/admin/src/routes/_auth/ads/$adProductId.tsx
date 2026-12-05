import { createFileRoute } from "@tanstack/react-router";

import { AdProductEditPage } from "@/pages/ad-product-edit-page";
import { RootOnly, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/ads/$adProductId")({
  beforeLoad: ({ context }) => requireRole(context.me, RootOnly),
  staticData: { title: "광고 상품 수정" },
  component: AdProductEditRoute,
});

function AdProductEditRoute() {
  const { adProductId } = Route.useParams();
  return <AdProductEditPage adProductId={Number(adProductId)} />;
}
