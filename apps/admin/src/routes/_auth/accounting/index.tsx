import { createFileRoute } from "@tanstack/react-router";

import { AccountingPage } from "@/pages/accounting-page";
import { requireRole, StaffAndAbove } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/accounting/")({
  // 사이드바·서버와 같은 운영진 이상 조건
  beforeLoad: ({ context }) => requireRole(context.me, StaffAndAbove),
  staticData: { title: "회계 결산" },
  component: AccountingPage,
});
