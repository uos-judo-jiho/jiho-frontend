import { Heart } from "lucide-react";

import { cn } from "@/shared/lib/utils";

type ReactionCountProps = {
  /** 없으면 조회 전이다 */
  summary?: { totalCount: number };
  className?: string;
};

/** 좋아요 수 */
export const ReactionCount = ({ summary, className }: ReactionCountProps) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 text-sm text-muted-foreground tabular-nums",
      className,
    )}
    title="좋아요 수"
  >
    <Heart className="size-3.5" aria-hidden />
    {summary ? summary.totalCount : "—"}
  </span>
);
