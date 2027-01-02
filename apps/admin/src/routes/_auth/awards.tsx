import { createFileRoute } from "@tanstack/react-router";

import { AwardsPage } from "@/pages/awards-page";
import { requireRole, StaffAndAbove } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/awards")({
  beforeLoad: ({ context }) => requireRole(context.me, StaffAndAbove),
  staticData: { title: "수상내역" },
  component: AwardsPage,
});
