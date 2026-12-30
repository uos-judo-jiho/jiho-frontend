import { type PeriodSearch, parsePeriodSearch } from "@/shared/lib/period";

import type { AuditTargetType } from "../api";
import { TARGET_LABELS } from "./describe";

export type AuditSearch = PeriodSearch & {
  actorId?: number;
  targetType?: AuditTargetType;
  /** 대상 하나의 이력만 볼 때. targetType 이 있어야 한다 */
  targetId?: number;
};

const parseId = (value: unknown) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
};

/** 주소에서 읽는다. 라우터가 원래 값에 덮어쓰므로 버릴 값은 undefined 로 적는다 */
export const parseAuditSearch = (
  search: Record<string, unknown>,
): AuditSearch => {
  const targetType =
    typeof search.targetType === "string" &&
    Object.hasOwn(TARGET_LABELS, search.targetType)
      ? (search.targetType as AuditTargetType)
      : undefined;

  return {
    from: undefined,
    to: undefined,
    ...parsePeriodSearch(search),
    actorId: parseId(search.actorId),
    targetType,
    targetId: targetType && parseId(search.targetId),
  };
};
