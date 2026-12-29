import { createFileRoute } from "@tanstack/react-router";

import { AccountingPage } from "@/pages/accounting";
import { ManagerAndAbove, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/accounting")({
  // 부비 내역은 운영진 이상만 본다
  beforeLoad: ({ context }) => requireRole(context.me, ManagerAndAbove),
  staticData: { title: "회계" },
  component: AccountingPage,
});
