import { SpecInput } from "@packages/jds/ui";
import { useId } from "react";
import { useController } from "react-hook-form";

import { type AnswerPath, type FormValues, pathOf } from "@/model/answers";
import type { Question } from "@/model/contract";

export const QuestionField = ({ question }: { question: Question }) => {
  const id = useId();
  const { field, fieldState } = useController<FormValues, AnswerPath>({
    name: pathOf(question.id),
  });
  const { error } = fieldState;
  const { hint, multiline } = question.input;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    // 긴 글은 화면에 남는 높이를 나눠 갖는다
    <div className={`flex flex-col gap-2.5 ${multiline ? "flex-1" : ""}`}>
      <label htmlFor={id} className="font-semibold text-ink-strong">
        {question.label}
        {!question.required && (
          <span className="ml-1.5 text-caption font-normal text-ink-subtle">
            선택
          </span>
        )}
      </label>
      <SpecInput
        {...field}
        id={id}
        spec={question.input}
        enterKeyHint={multiline ? undefined : "next"}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={`scroll-mt-24 scroll-mb-32 rounded-lg px-4 py-3.5 ${multiline ? "min-h-32 flex-1" : "min-h-14"}`}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-caption text-ink-subtle">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-caption text-danger">
          {error.message}
        </p>
      )}
    </div>
  );
};
