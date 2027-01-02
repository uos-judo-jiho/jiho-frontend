import type { ReactNode } from "react";

/** 제출하지 못했거나 질문이 바뀌었을 때의 안내 */
export const Notice = ({ children }: { children: ReactNode }) => (
  <p
    role="alert"
    className="rounded-lg bg-danger-soft px-4 py-3.5 text-caption text-ink-strong"
  >
    {children}
  </p>
);
