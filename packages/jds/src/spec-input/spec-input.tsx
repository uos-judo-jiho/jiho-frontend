import {
  type HTMLAttributes,
  type Ref,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";

import { caretAfterDigits, type InputSpec, toDisplay, toValue } from "./spec";

export type SpecInputProps = {
  /** 서버가 내려준 입력 방법 */
  spec: InputSpec;
  /** 저장할 값. 전화번호라면 하이픈 없는 숫자다 */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** 입력 요소를 준다. React Hook Form 이 틀린 칸으로 초점을 옮길 때 쓴다 */
  ref?: Ref<HTMLInputElement | HTMLTextAreaElement>;
  /** 휴대폰 키보드의 Enter 키 이름 */
  enterKeyHint?: HTMLAttributes<HTMLElement>["enterKeyHint"];
  id?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  className?: string;
};

/**
 * 서버가 내려준 `spec` 대로 그리는 입력칸.
 *
 * ```tsx
 * <SpecInput spec={question.input} value={answer} onChange={setAnswer} />
 * const error = validateSpec(question.input, answer, { required: question.required });
 * ```
 *
 * 숫자만 받는 칸은 다른 글자를 걸러 내고, `mask` 가 있으면 하이픈을 붙여 보여 준다.
 * `onChange` 로 나가는 값에는 하이픈이 없다.
 */
export const SpecInput = ({
  spec,
  value,
  onChange,
  onBlur,
  className,
  ref,
  ...rest
}: SpecInputProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  /** 방금 고친 자리 앞의 숫자 개수. 가운데를 고칠 때 커서가 끝으로 튀지 않게 한다 */
  const digitsBeforeCaret = useRef<number | null>(null);

  const setRef = useCallback(
    (element: HTMLInputElement | HTMLTextAreaElement | null) => {
      inputRef.current = element instanceof HTMLInputElement ? element : null;
      if (typeof ref === "function") return ref(element);
      if (ref) ref.current = element;
    },
    [ref],
  );

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || digitsBeforeCaret.current === null) return;
    const caret = caretAfterDigits(input.value, digitsBeforeCaret.current);
    input.setSelectionRange(caret, caret);
    digitsBeforeCaret.current = null;
  });

  const common = {
    ...rest,
    className: ["jds-spec-input", className].filter(Boolean).join(" "),
    placeholder: spec.placeholder,
    autoComplete: spec.autoComplete ?? undefined,
    inputMode: spec.inputMode,
    onBlur,
  };

  if (spec.multiline) {
    return (
      <textarea
        {...common}
        ref={setRef}
        rows={4}
        value={value}
        maxLength={spec.maxLength}
        onChange={(event) => onChange(toValue(spec, event.target.value))}
      />
    );
  }

  return (
    <input
      {...common}
      ref={setRef}
      type={spec.inputMode === "tel" ? "tel" : "text"}
      value={toDisplay(spec, value)}
      // 숫자 칸에 걸면 하이픈이 섞인 번호를 붙여넣을 때 뒷자리가 잘린다
      maxLength={spec.digitsOnly ? undefined : spec.maxLength}
      onChange={({ target }) => {
        if (spec.digitsOnly) {
          const caret = target.selectionStart ?? target.value.length;
          digitsBeforeCaret.current = toValue(
            spec,
            target.value.slice(0, caret),
          ).length;
        }
        onChange(toValue(spec, target.value));
      }}
    />
  );
};
