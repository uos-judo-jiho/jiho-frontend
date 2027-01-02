import { useState } from "react";
import { useController } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { useRecentParticipants } from "@/features/board";
import { MAX_PUBLIC_USER_PAGE_SIZE, usePublicUsers } from "@/features/user/api";
import { useRosterParticipants } from "@/features/roster";
import { ParticipantSelect } from "@/features/user/ui/participant-select";

import type { ArticleFormValues } from "../../lib/article-schema";
import { participantCandidates } from "../../lib/participant-candidates";
import { FieldErrorMessage } from "./field-error";

/** 최근 몇 번의 훈련까지 볼지 */
const RECENT_COUNT = 10;

/** 처음에 보여 줄 이름 수. 휴대폰에서 네다섯 줄이다 */
const INITIAL_COUNT = 20;

/**
 * 이름을 눌러서 고르는 참여 인원. 검색 없이 대부분을 고를 수 있게 자주 나오는
 * 사람부터 보여 주고, 목록에 없는 사람만 검색하거나 직접 적는다.
 *
 * 고른 사람을 앞으로 옮기지 않는다 — 누를 때마다 칩이 움직이면 잘못 누른다.
 */
export const ParticipantChipsField = () => {
  const { field, fieldState } = useController<ArticleFormValues, "tags">({
    name: "tags",
  });
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const recent = useRecentParticipants(RECENT_COUNT);
  const unregistered = useRosterParticipants();
  const users = usePublicUsers({ limit: MAX_PUBLIC_USER_PAGE_SIZE });

  const candidates = participantCandidates(
    recent.trainings.map(({ names }) => names),
    users.data?.items ?? [],
  );
  const shown = isExpanded ? candidates : candidates.slice(0, INITIAL_COUNT);
  const hiddenCount = candidates.length - shown.length;
  // 검색으로 더했거나 접힌 목록에 있는 사람도 골랐다면 보여야 뺄 수 있다
  const chips = [...new Set([...shown, ...field.value])];

  const toggle = (name: string) =>
    field.onChange(
      field.value.includes(name)
        ? field.value.filter((selected) => selected !== name)
        : [...field.value, name],
    );

  return (
    <fieldset data-field="tags" className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">
        참여 인원{" "}
        <span aria-live="polite" className="text-neutral-500">
          {field.value.length}명
        </span>
      </legend>

      {recent.isPending || users.isPending ? (
        <p className="text-sm text-neutral-500">부원을 불러오는 중…</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {chips.map((name) => {
            const isSelected = field.value.includes(name);
            return (
              <Button
                key={name}
                type="button"
                variant={isSelected ? "default" : "outline"}
                aria-pressed={isSelected}
                className="h-10"
                onClick={() => toggle(name)}
              >
                {name}
              </Button>
            );
          })}
          {hiddenCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              className="h-10"
              onClick={() => setIsExpanded(true)}
            >
              {hiddenCount}명 더 보기
            </Button>
          )}
        </div>
      )}

      {isSearching ? (
        <ParticipantSelect
          value={field.value}
          onChange={field.onChange}
          hideSelected
          unregistered={unregistered}
        />
      ) : (
        <Button
          type="button"
          variant="link"
          className="h-10 self-start px-0 underline"
          onClick={() => setIsSearching(true)}
        >
          목록에 없는 사람 추가
        </Button>
      )}
      <FieldErrorMessage error={fieldState.error} />
    </fieldset>
  );
};
