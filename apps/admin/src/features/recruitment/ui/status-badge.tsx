import { cn } from "@/shared/lib/utils";

import { type Status, STATUS_LABELS } from "../model/period";

const STYLES: Record<Status, string> = {
  draft: "bg-neutral-100 text-neutral-600",
  scheduled: "bg-blue-50 text-blue-700",
  open: "bg-green-50 text-green-700",
  closed: "bg-neutral-100 text-neutral-500",
};

export const StatusBadge = ({ status }: { status: Status }) => (
  <span
    className={cn(
      "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
      STYLES[status],
    )}
  >
    {STATUS_LABELS[status]}
  </span>
);
