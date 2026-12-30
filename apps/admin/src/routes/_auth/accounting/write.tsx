import { createFileRoute } from "@tanstack/react-router";

import { AccountingRecordNewPage } from "@/pages/accounting-record-page";
import { requireRole, StaffAndAbove } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/accounting/write")({
  beforeLoad: ({ context }) => requireRole(context.me, StaffAndAbove),
  staticData: { title: "회계 기록 작성", mobileFullPage: true },
  component: AccountingRecordNewPage,
});
