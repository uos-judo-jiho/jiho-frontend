import { useId, useState } from "react";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";

import { type RosterMember, useMergeRosterMembers } from "../api";
import { attendanceLabel, identityLabel } from "../model/roster";

const describe = (person: RosterMember) =>
  [
    person.name,
    identityLabel(person),
    attendanceLabel(person),
    person.user && "회원과 연결됨",
  ]
    .filter(Boolean)
    .join(" · ");

/** 이름을 다르게 적은 같은 사람을 고른 사람에게 합친다 */
export const RosterMerge = ({
  person,
  others,
  onDone,
}: {
  person: RosterMember;
  others: RosterMember[];
  onDone: () => void;
}) => {
  const id = useId();
  const merge = useMergeRosterMembers();
  const [intoId, setIntoId] = useState("");
  const into = others.find((other) => String(other.id) === intoId);

  const onMerge = async () => {
    if (!into) return;
    const confirmed = await openConfirmDialog({
      title: "한 사람으로 합치기",
      description: `${describe(person)}의 기록을 ${describe(into)}에 합치고, 명부에는 ${into.name}만 남깁니다. 되돌릴 수 없습니다.`,
      confirmText: "합치기",
      destructive: true,
    });
    if (confirmed) {
      merge.mutate(
        { rosterId: person.id, data: { intoId: into.id } },
        { onSuccess: onDone },
      );
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {person.name} 님과 같은 사람
      </label>
      <select
        id={id}
        value={intoId}
        onChange={(event) => setIntoId(event.target.value)}
        className="border-input h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <option value="">고르세요</option>
        {[...others]
          .sort((a, b) => a.name.localeCompare(b.name, "ko"))
          .map((other) => (
            <option key={other.id} value={other.id}>
              {describe(other)}
            </option>
          ))}
      </select>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onDone}>
          취소
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!into || merge.isPending}
          onClick={onMerge}
        >
          합치기
        </Button>
      </div>
    </div>
  );
};
