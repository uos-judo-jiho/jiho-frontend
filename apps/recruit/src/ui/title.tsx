import { type ReactNode, useEffect, useRef } from "react";

/**
 * 단계 제목. 단계가 바뀌면 화면을 맨 위로 올리고 여기에 초점을 둔다. 그러지 않으면
 * 스크린 리더 사용자는 화면이 바뀐 것을 알 수 없다.
 *
 * 첫 입력칸에는 초점을 두지 않는다. 키보드가 바로 올라와 질문을 가린다.
 */
export const Title = ({
  children,
  autoFocus = true,
}: {
  children: ReactNode;
  autoFocus?: boolean;
}) => {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!autoFocus) return;
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  return (
    <h1
      ref={ref}
      tabIndex={-1}
      className="text-title font-bold text-ink-strong outline-none"
    >
      {children}
    </h1>
  );
};
