import type { RosterCandidate, RosterMember } from "../api";
import { attendanceLabel, evidenceLabel, identityLabel } from "../model/roster";

/** 가입 신청자와 이름이 같은 명부의 사람. 고르면 승인하면서 지난 출석을 잇는다 */
export const LinkOnApproval = ({
  matches,
  selectedId,
  onSelect,
}: {
  matches: { person: RosterMember; candidate: RosterCandidate }[];
  selectedId: number | null;
  onSelect: (rosterId: number | null) => void;
}) => {
  if (matches.length === 0) return null;

  return (
    <fieldset className="rounded-lg border border-gray-200 bg-neutral-50 px-3 py-2 text-sm">
      <legend className="sr-only">지난 훈련 기록 연결</legend>
      <p className="font-medium">같은 이름의 훈련 기록이 있습니다</p>
      {matches.map(({ person, candidate }) => (
        <label key={person.id} className="flex items-start gap-2 py-1">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0"
            checked={selectedId === person.id}
            onChange={(event) =>
              onSelect(event.target.checked ? person.id : null)
            }
          />
          <span className="break-keep">
            {[
              person.name,
              identityLabel(person),
              attendanceLabel(person),
              evidenceLabel(candidate),
            ]
              .filter(Boolean)
              .join(" · ")}
            <br />
            <span className="text-neutral-500">
              같은 사람이면 선택하세요. 승인하면서 지난 출석을 연결합니다.
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  );
};
