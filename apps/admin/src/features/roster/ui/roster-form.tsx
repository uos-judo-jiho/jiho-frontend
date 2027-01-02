import { type FormEvent, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { type RosterMember, useUpdateRosterMember } from "../api";
import { identityLabel, parseOptionalNumber } from "../model/roster";

/** 이름·기수·입학연도. 지호지에서 찾은 값이 있으면 눌러서 채운다 */
export const RosterForm = ({
  person,
  onDone,
}: {
  person: RosterMember;
  onDone: () => void;
}) => {
  const id = useId();
  const update = useUpdateRosterMember();
  const [name, setName] = useState(person.name);
  const [generationText, setGenerationText] = useState(
    String(person.generation ?? ""),
  );
  const [entryYearText, setEntryYearText] = useState(
    String(person.entryYear ?? ""),
  );
  const generation = parseOptionalNumber(generationText, { min: 1, max: 200 });
  const entryYear = parseOptionalNumber(entryYearText, { min: 0, max: 99 });
  const isValid =
    name.trim() !== "" && generation !== undefined && entryYear !== undefined;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid || update.isPending) return;
    update.mutate(
      {
        rosterId: person.id,
        data: { name: name.trim(), generation, entryYear },
      },
      { onSuccess: onDone },
    );
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {person.hints.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-neutral-500">지호지에 쓴 글에서 찾음</span>
          {person.hints.map((hint) => (
            <Button
              key={identityLabel(hint)}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setGenerationText(String(hint.generation));
                setEntryYearText(String(hint.entryYear));
              }}
            >
              {identityLabel(hint)}
            </Button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="col-span-2 space-y-1 sm:col-span-1">
          <label htmlFor={`${id}-name`} className="text-sm font-medium">
            이름
          </label>
          <Input
            id={`${id}-name`}
            value={name}
            maxLength={20}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={`${id}-generation`} className="text-sm font-medium">
            기수
          </label>
          <Input
            id={`${id}-generation`}
            inputMode="numeric"
            placeholder="40"
            value={generationText}
            aria-invalid={generation === undefined}
            onChange={(event) => setGenerationText(event.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={`${id}-entry`} className="text-sm font-medium">
            입학연도 두 자리
          </label>
          <Input
            id={`${id}-entry`}
            inputMode="numeric"
            placeholder="24"
            value={entryYearText}
            aria-invalid={entryYear === undefined}
            onChange={(event) => setEntryYearText(event.target.value)}
          />
        </div>
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onDone}>
          취소
        </Button>
        <Button type="submit" size="sm" disabled={!isValid || update.isPending}>
          저장
        </Button>
      </div>
    </form>
  );
};
