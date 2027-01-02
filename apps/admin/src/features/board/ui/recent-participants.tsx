import { v2Admin } from "@packages/api";
import type { v2AdminModel } from "@packages/api/model";

import { Button } from "@/components/ui/button";

type RecentParticipantsProps = {
  value: string[];
  onChange: (next: string[]) => void;
};

/** 버튼으로 보여 줄 훈련 수 */
const RECENT_COUNT = 3;

/** 예전 훈련일지는 참여 인원이 tags 에만 있다 */
const namesOf = ({ participants, tags }: v2AdminModel.BoardSummary) => [
  ...new Set(
    participants.length > 0 ? participants.map(({ name }) => name) : tags,
  ),
];

/** "2026-12-04" → "12월 4일" */
const formatDay = (dateTime: string) => {
  const [, month, day] = dateTime.slice(0, 10).split("-").map(Number);
  return `${month}월 ${day}일`;
};

/** 최근 훈련마다의 참여 인원. 인원을 적지 않은 훈련은 뺀다 */
export const useRecentParticipants = (limit: number) => {
  const { data, isPending } = v2Admin.useListAdminBoards(
    { type: "training", limit },
    {
      axios: { withCredentials: true },
      query: { select: (response) => response.data.items },
    },
  );

  const trainings = (data ?? [])
    .map((board) => ({
      id: board.id,
      day: formatDay(board.dateTime),
      names: namesOf(board),
    }))
    .filter(({ names }) => names.length > 0);

  return { trainings, isPending };
};

/**
 * 지난 훈련의 참여 인원을 한 번에 더하는 버튼.
 *
 * 이미 고른 사람은 그대로 두고 없는 사람만 더한다. 불러오지 못하면 아무것도
 * 보이지 않는다 — 직접 고르는 길이 그대로 있어서 글쓰기를 막지 않는다.
 */
export const RecentParticipants = ({
  value,
  onChange,
}: RecentParticipantsProps) => {
  const { trainings } = useRecentParticipants(RECENT_COUNT);

  if (trainings.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-gray-500">지난 훈련에서 불러오기</span>
      {trainings.map(({ id, day, names }) => {
        const added = names.filter((name) => !value.includes(name));

        return (
          <Button
            key={id}
            type="button"
            variant="outline"
            size="sm"
            disabled={added.length === 0}
            onClick={() => onChange([...value, ...added])}
          >
            {day} · {names.length}명
          </Button>
        );
      })}
    </div>
  );
};
