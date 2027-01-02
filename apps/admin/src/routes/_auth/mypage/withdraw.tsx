import { createFileRoute } from "@tanstack/react-router";

import { WithdrawPage } from "@/pages/my-page/withdraw-page";

export const Route = createFileRoute("/_auth/mypage/withdraw")({
  component: WithdrawPage,
  staticData: { title: "회원 탈퇴" },
});
