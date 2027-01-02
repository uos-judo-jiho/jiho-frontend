import { type ComponentProps, useId } from "react";

/** 이름과 오류 문구가 붙은 한 줄 입력칸. `register` 의 결과를 그대로 넘긴다 */
export const TextField = ({
  label,
  hint,
  error,
  isOptional = false,
  ...props
}: ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string;
  isOptional?: boolean;
}) => {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor={id} className="font-semibold text-ink-strong">
        {label}
        {isOptional && (
          <span className="ml-1.5 text-caption font-normal text-ink-subtle">
            선택
          </span>
        )}
      </label>
      <input
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className="jds-spec-input min-h-14 scroll-mt-24 scroll-mb-32 rounded-lg px-4 py-3.5"
      />
      {hint && (
        <p id={`${id}-hint`} className="text-caption text-ink-subtle">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
};
