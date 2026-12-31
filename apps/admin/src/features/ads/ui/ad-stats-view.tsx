import type { v2AdminModel } from "@packages/api/model";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { placementLabel } from "../model/placements";
import { formatCount, formatCtr } from "../model/stats-range";
import { AdRevenueSection } from "./ad-revenue-section";

type AdStats = v2AdminModel.AdminAdStats;

/** 기간 합계 · 구좌별 · 상품별 · 일별 추이를 한 화면에 */
export const AdStatsView = ({
  stats,
  singlePlacement = false,
}: {
  stats: AdStats;
  /** 구좌 하나만 조회한 결과인지 */
  singlePlacement?: boolean;
}) => (
  <div className="flex flex-col gap-8">
    <SummaryCards totals={stats.totals} />
    {/* 수수료는 구좌를 합친 값뿐이라, 한 구좌의 클릭에 맞추면 단가가 부풀려진다 */}
    {!singlePlacement && <AdRevenueSection stats={stats} />}
    <ItemsTable items={stats.items} />
    {/* 기간이 바뀌면 "더보기" 로 연 줄 수를 처음으로 되돌린다 */}
    <DailyTable key={`${stats.from}:${stats.to}`} daily={stats.daily} />
  </div>
);

const SummaryCards = ({ totals }: { totals: AdStats["totals"] }) => (
  <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
    {[
      {
        label: "실린 횟수",
        value: totals.served > 0 ? formatCount(totals.served) : "–",
      },
      { label: "노출", value: formatCount(totals.impressions) },
      { label: "클릭", value: formatCount(totals.clicks) },
      {
        label: "노출률 (노출 ÷ 실린 횟수)",
        value: formatCtr(totals.viewableRate),
      },
      { label: "5초 이상 본 비율", value: formatCtr(totals.engagedRate) },
      { label: "클릭률 (클릭 ÷ 노출)", value: formatCtr(totals.ctr) },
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
            <TableHead className="text-right">노출률</TableHead>
            <TableHead className="text-right">5초 이상</TableHead>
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
              <TableCell>{placementLabel(item.placement)}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCount(item.impressions)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCount(item.clicks)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCtr(item.viewableRate)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCtr(item.engagedRate)}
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

/** 일별 추이를 보여 주기 시작하는 날. 광고 기록을 제대로 쌓기 시작한 날이다 */
export const DAILY_STATS_FIRST_DATE = "2026-12-05";

/** 일별 추이를 처음에 몇 줄 보일지, "더보기" 한 번에 몇 줄 더 보일지 */
const DAILY_PAGE_SIZE = 5;

/**
 * 일별 추이. 최근 날짜가 위로 오고, 처음에는 최근 5일만 보인다.
 *
 * 기간을 길게 잡으면 줄이 수백 개가 되어 아래 내용을 찾기 어렵다. 운영진이 보는
 * 것은 대부분 최근 며칠이라 나머지는 "더보기" 로 다섯 줄씩 연다.
 */
const DailyTable = ({ daily }: { daily: AdStats["daily"] }) => {
  const rows = daily
    .filter((day) => day.date >= DAILY_STATS_FIRST_DATE)
    .reverse();
  const [visible, setVisible] = useState(DAILY_PAGE_SIZE);
  const remaining = rows.length - visible;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">일별 추이</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-neutral-500">
          {DAILY_STATS_FIRST_DATE} 이후의 날짜가 기간에 없습니다.
        </p>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>날짜</TableHead>
                <TableHead className="text-right">노출</TableHead>
                <TableHead className="text-right">클릭</TableHead>
                <TableHead className="text-right">클릭률</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, visible).map((day) => (
                <TableRow key={day.date}>
                  <TableCell className="tabular-nums">{day.date}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(day.impressions)}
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
          {remaining > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-center"
              onClick={() => setVisible((count) => count + DAILY_PAGE_SIZE)}
            >
              더보기 ({remaining}일 남음)
            </Button>
          )}
        </>
      )}
    </section>
  );
};
