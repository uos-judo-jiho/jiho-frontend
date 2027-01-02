import { createFileRoute } from "@tanstack/react-router";

import { RosterPage } from "@/pages/roster-page";
import { requireRole, StaffAndAbove } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/roster")({
  beforeLoad: ({ context }) => requireRole(context.me, StaffAndAbove),
  staticData: { title: "부원 명부" },
  component: RosterPage,
});
