import { cn } from "@/shared/lib/utils";

import type { AccountingSummary } from "../api";
import { formatWon } from "../lib/format-won";

/** 기초 잔액 → 수입 → 지출 → 기말 잔액. 왼쪽부터 더하고 빼면 마지막 값이 된다 */
export const SummaryCards = ({ summary }: { summary: AccountingSummary }) => (
  <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {[
      {
        label: "기초 잔액",
        value: summary.openingBalance,
        hint: `${summary.from} 이전까지`,
      },
      { label: "수입", value: summary.totalIncome },
      { label: "지출", value: summary.totalExpense },
      {
        label: "기말 잔액",
        value: summary.closingBalance,
        hint: `${summary.to} 까지`,
      },
    ].map(({ label, value, hint }) => (
      <div
        key={label}
        className="flex flex-col gap-1 rounded-lg border border-gray-200 bg-white p-4"
      >
        <dt className="text-xs text-neutral-500">{label}</dt>
        <dd
          className={cn(
            "text-2xl font-semibold break-all",
            value < 0 && "text-red-600",
          )}
        >
          {formatWon(value)}
        </dd>
        {hint && <dd className="text-xs text-neutral-500">{hint}</dd>}
      </div>
    ))}
  </dl>
);
