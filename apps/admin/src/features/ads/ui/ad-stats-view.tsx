import type { v2AdminModel } from "@packages/api/model";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { formatCount, formatCtr } from "../model/stats-range";

type AdStats = v2AdminModel.AdminAdStats;

/**
 * 구좌 이름. 서버가 새 구좌를 더했는데 여기 이름이 없으면 값을 그대로 보인다
 * — 숫자가 사라지는 것보다 영문 키가 보이는 편이 낫다.
 */
export const PLACEMENT_NAMES: Record<string, string> = {
  "article-end": "글 상세 하단",
  "waza-end": "유도 기술 페이지 하단",
};

const placementName = (placement: string) =>
  PLACEMENT_NAMES[placement] ?? placement;

/** 기간 합계 · 상품/구좌별 · 일별 추이를 한 화면에 */
export const AdStatsView = ({ stats }: { stats: AdStats }) => (
  <div className="flex flex-col gap-8">
    <SummaryCards totals={stats.totals} />
    <ItemsTable items={stats.items} />
    <DailyTable daily={stats.daily} />
  </div>
);

const SummaryCards = ({ totals }: { totals: AdStats["totals"] }) => (
  <dl className="grid gap-3 sm:grid-cols-3">
    {[
      { label: "노출", value: formatCount(totals.impressions) },
      { label: "클릭", value: formatCount(totals.clicks) },
      { label: "클릭률", value: formatCtr(totals.ctr) },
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
);

const ItemsTable = ({ items }: { items: AdStats["items"] }) => (
  <section className="flex flex-col gap-3">
    <h2 className="text-lg font-semibold">상품 · 구좌별</h2>
    {items.length === 0 ? (
      <p className="text-sm text-neutral-500">
        이 기간에 기록된 노출·클릭이 없습니다.
      </p>
    ) : (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>상품</TableHead>
            <TableHead>구좌</TableHead>
            <TableHead className="text-right">노출</TableHead>
            <TableHead className="text-right">클릭</TableHead>
            <TableHead className="text-right">클릭률</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={`${item.adProductId}:${item.placement}`}>
              <TableCell className="font-medium">
                {item.productName ?? (
                  <span className="text-neutral-400">
                    삭제된 상품 #{item.adProductId}
                  </span>
                )}
              </TableCell>
              <TableCell>{placementName(item.placement)}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCount(item.impressions)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCount(item.clicks)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCtr(item.ctr)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )}
  </section>
);

/**
 * 일별 추이. 차트 라이브러리를 들이지 않고 노출 수를 막대 폭으로만 보인다 —
 * 운영진이 보는 것은 "어느 날 튀었나" 정도라 표와 막대로 충분하다.
 * 최근 날짜가 위로 오게 뒤집는다.
 */
const DailyTable = ({ daily }: { daily: AdStats["daily"] }) => {
  const max = Math.max(1, ...daily.map((day) => day.impressions));

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">일별 추이</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>날짜</TableHead>
            <TableHead className="w-1/2">노출</TableHead>
            <TableHead className="text-right">클릭</TableHead>
            <TableHead className="text-right">클릭률</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...daily].reverse().map((day) => (
            <TableRow key={day.date}>
              <TableCell className="tabular-nums">{day.date}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 rounded-full bg-neutral-800"
                    style={{ width: `${(day.impressions / max) * 100}%` }}
                    aria-hidden
                  />
                  <span className="shrink-0 text-xs tabular-nums text-neutral-600">
                    {formatCount(day.impressions)}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCount(day.clicks)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCtr(day.ctr)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
};
