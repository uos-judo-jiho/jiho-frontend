import type { ComponentProps } from "react";

const BASE =
  "flex min-h-14 w-full items-center justify-center rounded-lg px-5 text-button font-semibold transition-[transform,background-color,opacity] duration-150 ease-brand active:scale-[0.98] motion-reduce:active:scale-100";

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
