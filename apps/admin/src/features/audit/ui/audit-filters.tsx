import { v2Admin } from "@packages/api";

import { getUserLabel } from "@/features/user/utils/get-user-label";
import { StaffAndAbove } from "@/shared/auth/roles";

import type { AuditTargetType } from "../api";
import { TARGET_LABELS } from "../model/describe";
import type { AuditSearch } from "../model/search";

const SELECT_CLASS =
  "border-input h-9 rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

type AuditFiltersProps = {
  value: Pick<AuditSearch, "actorId" | "targetType">;
  onChange: (patch: Pick<AuditSearch, "actorId" | "targetType">) => void;
};

/** 작업한 사람과 대상 종류 */
export const AuditFilters = ({ value, onChange }: AuditFiltersProps) => {
  const { data: users = [] } = v2Admin.useListAdminUsers(undefined, {
    axios: { withCredentials: true },
    query: { select: (response) => response.data.users },
  });
  // 관리자 작업을 할 수 있는 사람만. 지금은 권한이 없어도 주소로 고른 사람은 남긴다
  const actors = users.filter(
    ({ id, role }) => StaffAndAbove.includes(role) || id === value.actorId,
  );

  return (
    <div className="flex flex-wrap gap-2">
      <select
        aria-label="대상"
        className={SELECT_CLASS}
        value={value.targetType ?? ""}
        onChange={(event) =>
          onChange({
            targetType: (event.target.value || undefined) as
              | AuditTargetType
              | undefined,
          })
        }
      >
        <option value="">모든 대상</option>
        {Object.entries(TARGET_LABELS).map(([type, label]) => (
          <option key={type} value={type}>
            {label}
          </option>
        ))}
      </select>
      <select
        aria-label="작업한 사람"
        className={SELECT_CLASS}
        value={value.actorId ?? ""}
        onChange={(event) =>
          onChange({ actorId: Number(event.target.value) || undefined })
        }
      >
        <option value="">모든 사람</option>
        {actors.map((user) => (
          <option key={user.id} value={user.id}>
            {getUserLabel(user)}
          </option>
        ))}
      </select>
    </div>
  );
};
