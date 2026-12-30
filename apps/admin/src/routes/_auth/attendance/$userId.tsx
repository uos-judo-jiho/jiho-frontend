import { createFileRoute } from "@tanstack/react-router";

import { UserAttendancePage } from "@/pages/user-attendance-page";
import { requireRole, StaffAndAbove } from "@/shared/auth/roles";
import { parsePeriodSearch, periodFromSearch } from "@/shared/lib/period";

export const Route = createFileRoute("/_auth/attendance/$userId")({
  validateSearch: parsePeriodSearch,
  beforeLoad: ({ context }) => requireRole(context.me, StaffAndAbove),
  staticData: { title: "회원 출석" },
  component: UserAttendanceRoute,
});

function UserAttendanceRoute() {
  const { userId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <UserAttendancePage
      userId={Number(userId)}
      period={periodFromSearch(search)}
      onPeriodChange={(period) => navigate({ search: period, replace: true })}
    />
  );
}
