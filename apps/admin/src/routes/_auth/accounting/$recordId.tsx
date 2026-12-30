import { createFileRoute } from "@tanstack/react-router";

import { AccountingRecordEditPage } from "@/pages/accounting-record-page";
import {
  hasRole,
  ManagerAndAbove,
  requireRole,
  StaffAndAbove,
} from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/accounting/$recordId")({
  beforeLoad: ({ context }) => requireRole(context.me, StaffAndAbove),
  staticData: { title: "회계 기록 수정", mobileFullPage: true },
  component: AccountingRecordEditRoute,
});

function AccountingRecordEditRoute() {
  const { recordId } = Route.useParams();
  const { me } = Route.useRouteContext();
  return (
    <AccountingRecordEditPage
      recordId={Number(recordId)}
      canSeeHistory={hasRole(me, ManagerAndAbove)}
    />
  );
}
