import { Link } from "@tanstack/react-router";

import { RouterUrl } from "@/app/routers/router-url";
import { Button } from "@/components/ui/button";
import { formatPublicUserLabel } from "@/features/user/api";

import { type RosterMember, useLinkRosterMember } from "../api";
import { attendanceLabel, evidenceLabel, identityLabel } from "../model/roster";
import { confirmLink } from "./confirm-link";

/** 명부의 사람과 이름이 같은 회원. 정하는 것은 운영진이다 */
export const RosterSuggestions = ({ people }: { people: RosterMember[] }) => {
  const link = useLinkRosterMember();

  return (
    <ul className="divide-y divide-gray-200 border-y border-gray-200">
      {people.map((person) => (
        <li key={person.id} className="flex flex-col gap-3 py-4">
          <div>
            <p className="font-medium">{person.name}</p>
            <p className="text-sm text-neutral-500">
              {[identityLabel(person), attendanceLabel(person)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <ul className="flex flex-col gap-2">
            {person.candidates.map((candidate) => (
              <li
                key={candidate.user.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2"
              >
                <div className="min-w-0 text-sm">
                  <p>
                    회원 {formatPublicUserLabel(candidate.user)}
                    {candidate.user.major && ` · ${candidate.user.major}`}
                  </p>
                  <p className="text-neutral-500">{evidenceLabel(candidate)}</p>
                </div>
                {candidate.status === "pending" ? (
                  <Link
                    to={RouterUrl.회원.목록}
                    className="text-sm text-neutral-600 underline"
                  >
                    가입 승인 먼저 하기
                  </Link>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={link.isPending}
                    onClick={async () => {
                      if (await confirmLink(person, candidate)) {
                        link.mutate({
                          rosterId: person.id,
                          data: { userId: candidate.user.id },
                        });
                      }
                    }}
                  >
                    같은 사람입니다
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
};
