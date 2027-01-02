import { createFileRoute } from "@tanstack/react-router";

import { RecruitmentFormPage } from "@/pages/recruitment-form-page";
import { ManagerAndAbove, requireRole } from "@/shared/auth/roles";

export const Route = createFileRoute("/_auth/recruitment/$formId/")({
  beforeLoad: ({ context }) => requireRole(context.me, ManagerAndAbove),
  staticData: { title: "모집 폼", mobileFullPage: true },
  component: RecruitmentFormRoute,
});

function RecruitmentFormRoute() {
  const { formId } = Route.useParams();
  return <RecruitmentFormPage key={formId} formId={Number(formId)} />;
}
