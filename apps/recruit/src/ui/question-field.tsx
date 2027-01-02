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

  return (
    <div className="flex flex-col gap-2.5">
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
        enterKeyHint={question.input.multiline ? undefined : "next"}
        aria-invalid={Boolean(error)}
        aria-describedby={error && `${id}-error`}
        className="min-h-14 scroll-mt-24 scroll-mb-32 rounded-lg px-4 py-3.5"
      />
      {error && (
        <p id={`${id}-error`} className="text-caption text-danger">
          {error.message}
        </p>
      )}
    </div>
  );
};
