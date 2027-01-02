import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { type FormSummary, useCreateRecruitmentForm } from "../api";
import { nextSemesterName } from "../model/period";

/** 새 학기 폼을 만든다. 보통 지난 학기 질문에서 시작하므로 그것을 먼저 권한다 */
export const CreateFormPanel = ({
  forms,
  onCancel,
}: {
  /** 최근에 만든 순서 */
  forms: FormSummary[];
  onCancel: () => void;
}) => {
  const navigate = useNavigate();
  const create = useCreateRecruitmentForm();
  const sources = forms.filter(({ questionCount }) => questionCount > 0);
  const [name, setName] = useState(nextSemesterName);
  const [copyFrom, setCopyFrom] = useState(String(sources[0]?.id ?? ""));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    create.mutate(
      {
        data: {
          name: name.trim(),
          copyFrom: copyFrom ? Number(copyFrom) : undefined,
        },
      },
      {
        onSuccess: ({ data }) =>
          navigate({
            to: "/recruitment/$formId",
            params: { formId: String(data.id) },
          }),
      },
    );
  };

  return (
    <form
      onSubmit={submit}
      aria-label="새 모집 폼"
      className="flex flex-col gap-4 rounded-lg border p-4"
    >
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">이름</span>
        <Input
          autoFocus
          value={name}
          maxLength={50}
          onChange={(event) => setName(event.target.value)}
        />
        <span className="text-xs text-neutral-500">
          지원자에게도 보이는 이름입니다.
        </span>
      </label>
      {sources.length > 0 && (
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">질문 가져오기</span>
          <select
            value={copyFrom}
            onChange={(event) => setCopyFrom(event.target.value)}
            className="h-9 rounded-md border bg-white px-3 text-base md:text-sm"
          >
            {sources.map(({ id, name, questionCount }) => (
              <option key={id} value={id}>
                {name} (질문 {questionCount}개)
              </option>
            ))}
            <option value="">가져오지 않음</option>
          </select>
        </label>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" disabled={!name.trim() || create.isPending}>
          {create.isPending ? "만드는 중…" : "만들기"}
        </Button>
      </div>
    </form>
  );
};
