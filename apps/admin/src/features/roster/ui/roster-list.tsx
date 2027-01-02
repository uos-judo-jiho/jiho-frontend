import { useState } from "react";

import { openConfirmDialog } from "@/components/common/Modals";
import { Button } from "@/components/ui/button";
import { formatPublicUserLabel } from "@/features/user/api";

import { type RosterMember, useUnlinkRosterMember } from "../api";
import { attendanceLabel, identityLabel } from "../model/roster";
import { RosterForm } from "./roster-form";
import { RosterMerge } from "./roster-merge";

type Editing = { id: number; mode: "edit" | "merge" } | null;

export const RosterList = ({
  people,
  everyone,
}: {
  people: RosterMember[];
  /** 합칠 상대를 고를 전체 명부 */
  everyone: RosterMember[];
}) => {
  const [editing, setEditing] = useState<Editing>(null);
  const unlink = useUnlinkRosterMember();
  const close = () => setEditing(null);

  const confirmUnlink = async (person: RosterMember) => {
    const confirmed = await openConfirmDialog({
      title: "연결 풀기",
      description: `${person.name} 님의 ${attendanceLabel(person)}가 회원의 출석에서 빠집니다. 훈련일지의 이름은 그대로입니다.`,
      confirmText: "연결 풀기",
    });
    if (confirmed) {
      unlink.mutate({ rosterId: person.id, data: { userId: null } });
    }
  };

  return (
    <ul className="divide-y divide-gray-200 border-y border-gray-200">
      {people.map((person) => (
        <li key={person.id} className="py-3">
          {editing?.id === person.id ? (
            editing.mode === "edit" ? (
              <RosterForm person={person} onDone={close} />
            ) : (
              <RosterMerge
                person={person}
                others={everyone.filter(({ id }) => id !== person.id)}
                onDone={close}
              />
            )
          ) : (
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{person.name}</p>
                <p className="text-sm break-keep text-neutral-500">
                  {[
                    identityLabel(person) || "기수 모름",
                    attendanceLabel(person),
                    person.user &&
                      `연결한 회원 ${formatPublicUserLabel(person.user)}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`${person.name} 수정`}
                  onClick={() => setEditing({ id: person.id, mode: "edit" })}
                >
                  수정
                </Button>
                {person.user ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`${person.name} 연결 풀기`}
                    disabled={unlink.isPending}
                    onClick={() => confirmUnlink(person)}
                  >
                    연결 풀기
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`${person.name} 합치기`}
                    onClick={() => setEditing({ id: person.id, mode: "merge" })}
                  >
                    합치기
                  </Button>
                )}
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
};
