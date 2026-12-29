import type { v2AdminModel } from "@packages/api/model";

/** 회원 추가 정보 수정 폼이 다루는 값. */
export type UserInfoFormValues = {
  name: string;
  generation: number | null;
  studentId: string;
  major: string;
  phoneNumber: string;
  graduationYear: number | null;
};

type AdditionalInfo = v2AdminModel.GetAdminUser200UserAdditionalInfo;

/** 서버가 내려준 추가 정보를 폼 초기값으로 바꾼다. */
export const toUserInfoFormValues = (
  info: AdditionalInfo,
): UserInfoFormValues => ({
  name: info?.name ?? "",
  generation: info?.generation ?? null,
  studentId: info?.studentId ?? "",
  major: info?.major ?? "",
  phoneNumber: info?.phoneNumber ?? "",
  graduationYear: info?.graduationYear ?? null,
});

/**
 * 바뀐 값만 담은 요청 본문을 만든다.
 *
 * `PUT /v2/admin/users/{adminId}` 는 보낸 키만 반영하고 빠진 키는 건드리지
 * 않는다 (api `adminUsersService.updateUserExtendedInfo`). 그래서 직책
 * (`positions`)·등급(`role`) 처럼 이 폼이 다루지 않는 값은 아예 보내지 않는다.
 *
 * 비어 있는 숫자 칸(`null`)은 "모름" 이지 0 이 아니므로, 기수는 값이 있을 때만
 * 보낸다. 졸업 년도는 `null` 이 "재학/미졸업" 이라는 뜻이라 지울 수 있게 둔다.
 */
export const buildUserInfoPayload = (
  initial: UserInfoFormValues,
  next: UserInfoFormValues,
): v2AdminModel.UpdateAdminUserBody => {
  const payload: v2AdminModel.UpdateAdminUserBody = {};

  const textKeys = ["name", "studentId", "major", "phoneNumber"] as const;

  for (const key of textKeys) {
    const value = next[key].trim();

    if (value !== initial[key].trim()) {
      payload[key] = value;
    }
  }

  if (
    next.generation !== null &&
    Number.isFinite(next.generation) &&
    next.generation !== initial.generation
  ) {
    payload.generation = next.generation;
  }

  const graduationYear = Number.isFinite(next.graduationYear)
    ? next.graduationYear
    : null;

  if (graduationYear !== initial.graduationYear) {
    payload.graduationYear = graduationYear;
  }

  return payload;
};

/** 보낼 것이 하나도 없으면 요청 자체를 생략한다. */
export const hasUserInfoChanges = (
  payload: v2AdminModel.UpdateAdminUserBody,
): boolean => Object.keys(payload).length > 0;
