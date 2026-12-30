import { createFileRoute } from "@tanstack/react-router";

import { parseAuditSearch } from "@/features/audit";
import { AuditLogPage } from "@/pages/audit-log-page";
import { ManagerAndAbove, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/audit-logs/")({
  validateSearch: parseAuditSearch,
  beforeLoad: ({ context }) => requireRole(context.me, ManagerAndAbove),
  staticData: { title: "변경 이력" },
  component: AuditLogRoute,
});

function AuditLogRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <AuditLogPage
      search={search}
      onSearchChange={(next) => navigate({ search: next, replace: true })}
    />
  );
}
