import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { AWARD_COUNTS, type AwardValues } from "../model/award";

type AwardFormProps = {
  initial: AwardValues;
  submitLabel: string;
  isSaving: boolean;
  onSubmit: (values: AwardValues) => void;
  onCancel: () => void;
};

/** 수상내역 등록·수정 폼 */
export const AwardForm = ({
  initial,
  submitLabel,
  isSaving,
  onSubmit,
  onCancel,
}: AwardFormProps) => {
  const [values, setValues] = useState(initial);
  const title = values.title.trim();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (title) onSubmit({ ...values, title });
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4"
    >
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">대회 이름</span>
        <Input
          autoFocus
          value={values.title}
          placeholder="제40회 서울시회장배 유도대회"
          onChange={(event) =>
            setValues({ ...values, title: event.target.value })
          }
        />
      </label>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {AWARD_COUNTS.map(({ key, label }) => (
          <label key={key} className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{label}</span>
            <Input
              inputMode="numeric"
              // 0 을 지우고 쓰지 않아도 되게 비워 보여 준다
              placeholder="0"
              value={values[key] || ""}
              onChange={(event) =>
                setValues({
                  ...values,
                  [key]: Number(
                    event.target.value.replace(/\D/g, "").slice(0, 3),
                  ),
                })
              }
            />
          </label>
        ))}
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={!title || isSaving}>
          {isSaving ? "저장 중…" : submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          취소
        </Button>
      </div>
    </form>
  );
};
