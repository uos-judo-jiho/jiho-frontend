import { redirect } from "@tanstack/react-router";

import type { Me } from "./ensure-me";

/** 제휴 광고는 수수료 수익과 표시 의무가 걸린 데이터라 root 만 다룬다 */
export const RootOnly = ["root"];
/** 임원 이상: 관리자, 회장, 운영진 */
export const ManagerAndAbove = ["root", "president", "manager"];
export const StaffAndAbove = [...ManagerAndAbove, "staff"];
export const GeneralAndAbove = [...StaffAndAbove, "general"];
export const VideoLabelingRoles = [...GeneralAndAbove, "graduate"];

export const hasRole = (me: Me, allowedRoles: string[]) =>
  !!me.user.role && allowedRoles.includes(me.user.role);

/**
 * 라우트 beforeLoad 에서 권한을 확인한다.
 * 권한이 없으면 홈으로 돌려보낸다 — 렌더 후 <Navigate> 가 아니라
 * 네비게이션 단계에서 막히므로 화면이 한 번 깜빡이지 않는다.
 */
export const requireRole = (me: Me, allowedRoles: string[]) => {
  if (!hasRole(me, allowedRoles)) {
    throw redirect({ to: "/" });
  }
};
