import type { ComponentProps } from "react";

const PRESSABLE =
  "flex min-h-14 items-center justify-center rounded-lg transition-[transform,background-color,opacity] duration-150 ease-brand active:scale-[0.98] motion-reduce:active:scale-100";

const BASE = `${PRESSABLE} w-full px-5 text-button font-semibold`;

const TONE = {
  primary: "bg-inverse text-on-inverse hover:bg-ink",
  secondary: "bg-surface-subtle text-ink hover:bg-line-subtle",
};

type Tone = keyof typeof TONE;

export const Button = ({
  tone = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { tone?: Tone }) => (
  <button
    type="button"
    {...props}
    className={`${BASE} ${TONE[tone]} disabled:opacity-50 ${className}`}
  />
);

export const ButtonLink = ({
  tone = "primary",
  className = "",
  children,
  ...props
}: ComponentProps<"a"> & { tone?: Tone }) => (
  <a {...props} className={`${BASE} ${TONE[tone]} ${className}`}>
    {children}
  </a>
);

/** 글자 대신 아이콘만 있는 링크. `label` 은 화면 읽기 프로그램이 읽는다 */
export const IconLink = ({
  label,
  children,
  ...props
}: ComponentProps<"a"> & { label: string }) => (
  <a
    {...props}
    aria-label={label}
    title={label}
    className={`${PRESSABLE} w-14 shrink-0 ${TONE.secondary}`}
  >
    {children}
  </a>
);
