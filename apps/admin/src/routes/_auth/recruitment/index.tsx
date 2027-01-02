import { createFileRoute } from "@tanstack/react-router";

import { RecruitmentPage } from "@/pages/recruitment-page";
import { ManagerAndAbove, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/recruitment/")({
  beforeLoad: ({ context }) => requireRole(context.me, ManagerAndAbove),
  staticData: { title: "신입 모집", mobileFullPage: true },
  component: RecruitmentPage,
});
