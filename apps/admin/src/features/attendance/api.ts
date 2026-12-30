import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";
import { keepPreviousData } from "@tanstack/react-query";

import type { Period } from "@/shared/lib/period";

export type Attendance = v2AdminModel.Attendance;
export type AttendanceMember = Attendance["members"][number];
export type UserAttendance = v2AdminModel.UserAttendance;

/** 훈련일지를 고치면 바로 달라지는 값이라 전역 기본값(24시간)보다 짧게 둔다 */
const STALE_TIME = 30 * 1000;

export const useAttendance = (
  period: Period,
  { enabled }: { enabled: boolean },
) =>
  v2Admin.useGetAttendance(period, {
    axios: { withCredentials: true },
    query: {
      enabled,
      staleTime: STALE_TIME,
      placeholderData: keepPreviousData,
      select: (response) => response.data,
    },
  });

export const useUserAttendance = (
  userId: number,
  period: Period,
  { enabled }: { enabled: boolean },
) =>
  v2Admin.useGetUserAttendance(userId, period, {
    axios: { withCredentials: true },
    query: {
      enabled,
      staleTime: STALE_TIME,
      placeholderData: keepPreviousData,
      select: (response) => response.data,
    },
  });
