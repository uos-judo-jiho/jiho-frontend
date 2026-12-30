import { createFileRoute } from "@tanstack/react-router";

import { AccountingImportPage } from "@/pages/accounting-import-page";
import { requireRole, StaffAndAbove } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/accounting/import")({
  beforeLoad: ({ context }) => requireRole(context.me, StaffAndAbove),
  staticData: { title: "거래내역 가져오기" },
  component: AccountingImportPage,
});
