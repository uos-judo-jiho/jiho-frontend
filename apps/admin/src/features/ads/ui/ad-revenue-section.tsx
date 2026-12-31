import type { v2AdminModel } from "@packages/api/model";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { summarizePlacements } from "../model/placement-summary";
import { placementLabel } from "../model/placements";
import {
  calculateRevenue,
  formatWon,
  parseAmount,
  shareByClicks,
} from "../model/revenue";
import { formatCount, formatCtr } from "../model/stats-range";

type AdStats = v2AdminModel.AdminAdStats;

/**
 * 구좌별 비교와 수수료 단가.
 *
 * 수수료는 쿠팡 파트너스 리포트에만 있어 직접 적는다. 저장하지 않는다 — 원본이
 * 쿠팡에 있고, 취소·반품으로 나중에 바뀌는 값이라 사본을 두면 어긋난다.
 */
export const AdRevenueSection = ({
  stats: { totals, items },
}: {
  stats: AdStats;
}) => {
  const [commissionText, setCommissionText] = useState("");
  const [ordersText, setOrdersText] = useState("");
  const commission = parseAmount(commissionText);
  const revenue =
    commission === null
      ? null
      : calculateRevenue(
          { commission, orders: parseAmount(ordersText) },
          totals,
        );
  const placements = summarizePlacements(items);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">구좌별 성과와 수수료</h2>
      <p className="text-sm text-neutral-600">
        쿠팡 파트너스 리포트에서 같은 기간의 수수료를 옮겨 적으면 구좌의 단가를
        계산합니다. 적은 값은 저장되지 않습니다.
      </p>

      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">수수료 (원)</span>
          <Input
            inputMode="numeric"
            className="w-40"
            placeholder="예: 3000"
            value={commissionText}
            onChange={(event) => setCommissionText(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">구매 건수 (선택)</span>
          <Input
            inputMode="numeric"
            className="w-40"
            placeholder="예: 2"
            value={ordersText}
            onChange={(event) => setOrdersText(event.target.value)}
          />
        </label>
      </div>

      {revenue && (
        <dl className="grid gap-3 sm:grid-cols-3">
          {[
            {
              label: "노출 1,000회당 수수료",
              value: formatWon(revenue.perThousandViews),
            },
            { label: "클릭당 수수료", value: formatWon(revenue.perClick) },
            {
              label: "구매 전환율 (구매 ÷ 클릭)",
              value: formatCtr(revenue.conversionRate),
            },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col gap-1 rounded-lg border border-gray-200 bg-white p-4"
            >
              <dt className="text-xs text-neutral-500">{label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {placements.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>구좌</TableHead>
              <TableHead className="text-right">노출</TableHead>
              <TableHead className="text-right">클릭</TableHead>
              <TableHead className="text-right">클릭률</TableHead>
              {commission !== null && (
                <TableHead className="text-right">추정 수수료</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {placements.map((row) => (
              <TableRow key={row.placement}>
                <TableCell className="font-medium">
                  {placementLabel(row.placement)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCount(row.impressions)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCount(row.clicks)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCtr(row.ctr)}
                </TableCell>
                {commission !== null && (
                  <TableCell className="text-right tabular-nums">
                    {formatWon(
                      shareByClicks(commission, row.clicks, totals.clicks),
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {commission !== null && (
        <p className="text-xs text-neutral-500">
          추정 수수료는 전체 수수료를 클릭 비율대로 나눈 값입니다. 쿠팡이 구좌를
          구분해 주지 않아 실제와 다를 수 있습니다.
        </p>
      )}
    </section>
  );
};
