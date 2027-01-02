import { createFileRoute } from "@tanstack/react-router";

import { RecruitmentApplicationsPage } from "@/pages/recruitment-applications-page";
import { ManagerAndAbove, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/recruitment/$formId/applications")(
  {
    beforeLoad: ({ context }) => requireRole(context.me, ManagerAndAbove),
    staticData: { title: "지원서", mobileFullPage: true },
    component: RecruitmentApplicationsRoute,
  },
);

function RecruitmentApplicationsRoute() {
  const { formId } = Route.useParams();
  return <RecruitmentApplicationsPage key={formId} formId={Number(formId)} />;
}
