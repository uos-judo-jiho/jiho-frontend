import { type ReactNode, useEffect, useRef } from "react";

import { cn } from "@/shared/lib/utils";

type RevealStepProps = {
  children: ReactNode;
  /** 새로 나타난 것임을 움직임으로 알리고 화면 안으로 끌어온다 */
  animate: boolean;
};

/** 앞 항목을 채우면 나타나는 폼의 한 단계 */
export const RevealStep = ({ children, animate }: RevealStepProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!animate) return;
    ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [animate]);

  return (
    <div
      ref={ref}
      className={cn(
        // 아래에 붙은 저장 버튼에 가리지 않을 만큼 띄운다
        "flex scroll-mb-28 flex-col gap-5",
        animate &&
          "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300",
      )}
    >
      {children}
    </div>
  );
};
