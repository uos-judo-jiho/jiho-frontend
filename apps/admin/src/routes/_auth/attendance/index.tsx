import { createFileRoute } from "@tanstack/react-router";

import { AttendancePage } from "@/pages/attendance-page";
import { requireRole, StaffAndAbove } from "@/shared/auth/roles";
import { parsePeriodSearch, periodFromSearch } from "@/shared/lib/period";

export const Route = createFileRoute("/_auth/attendance/")({
  validateSearch: parsePeriodSearch,
  beforeLoad: ({ context }) => requireRole(context.me, StaffAndAbove),
  staticData: { title: "출석 현황" },
  component: AttendanceRoute,
});

function AttendanceRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <AttendancePage
      period={periodFromSearch(search)}
      onPeriodChange={(period) => navigate({ search: period, replace: true })}
    />
  );
}
