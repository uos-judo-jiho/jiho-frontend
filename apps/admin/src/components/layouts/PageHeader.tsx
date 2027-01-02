import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  /** 오른쪽에 두는 버튼. 좁으면 제목 아래로 내려간다 */
  rightElement?: ReactNode;
  className?: string;
}

/** 모든 화면의 머리말. 제목의 크기와 설명의 색을 여기 한 곳에서 정한다 */
export const PageHeader = ({
  title,
  description,
  badge,
  rightElement,
  className,
}: PageHeaderProps) => (
  <div
    className={cn(
      "flex flex-wrap items-start justify-between gap-3",
      className,
    )}
  >
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold [overflow-wrap:anywhere]">{title}</h1>
        {badge}
      </div>
      {description && (
        <p className="text-sm break-keep text-neutral-500">{description}</p>
      )}
    </div>
    {rightElement && <div className="flex shrink-0 gap-2">{rightElement}</div>}
  </div>
);
