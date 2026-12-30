import type { AccountingSummary } from "../api";
import { formatWon } from "../lib/format-won";
import { EXPENSE_COLOR } from "./series-colors";
import { SummaryTable } from "./summary-table";

/** 지출이 어디에 쓰였는지 큰 순서로. 수입 분류는 아래 표에서 함께 본다 */
export const CategoryBreakdown = ({
  summary,
}: {
  summary: AccountingSummary;
}) => {
  const expenses = summary.groups
    .filter((group) => group.expense > 0)
    .sort((a, b) => b.expense - a.expense);
  const largest = expenses[0]?.expense ?? 0;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">분류별 지출</h2>
      {expenses.length === 0 ? (
        <p className="text-sm text-neutral-500">이 기간에 지출이 없습니다.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {expenses.map((group) => (
            <li key={group.key} className="flex flex-col gap-1">
              <div className="flex justify-between gap-3 text-sm">
                <span>{group.label}</span>
                <span className="tabular-nums">
                  <span className="font-medium">
                    {formatWon(group.expense)}
                  </span>
                  <span className="ml-2 inline-block w-12 text-right text-neutral-500">
                    {((group.expense / summary.totalExpense) * 100).toFixed(1)}%
                  </span>
                </span>
              </div>
              <div
                aria-hidden
                className="h-3 rounded-r-sm"
                style={{
                  width: `${(group.expense / largest) * 100}%`,
                  minWidth: 2,
                  backgroundColor: EXPENSE_COLOR,
                }}
              />
            </li>
          ))}
        </ul>
      )}
      {summary.groups.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm text-neutral-600">
            수입까지 표로 보기
          </summary>
          <SummaryTable groups={summary.groups} labelHeader="분류" />
        </details>
      )}
    </section>
  );
};
