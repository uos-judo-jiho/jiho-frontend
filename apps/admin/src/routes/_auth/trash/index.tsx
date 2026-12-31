import { createFileRoute } from "@tanstack/react-router";

import { TrashPage } from "@/pages/trash-page";
import { GeneralAndAbove, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/trash/")({
  beforeLoad: ({ context }) => requireRole(context.me, GeneralAndAbove),
  staticData: { title: "휴지통" },
  component: TrashPage,
});
