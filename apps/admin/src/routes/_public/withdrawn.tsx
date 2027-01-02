import { createFileRoute } from "@tanstack/react-router";

import { WithdrawnPage } from "@/pages/withdrawn-page";

/** 로그인이 필요 없는 쪽에 둔다 — 탈퇴한 뒤라 내 정보를 다시 받을 수 없다 */
export const Route = createFileRoute("/_public/withdrawn")({
  staticData: { title: "탈퇴 완료" },
  component: WithdrawnPage,
});
