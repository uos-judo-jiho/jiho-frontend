import type { v2AdminModel } from "@packages/api/model";
import { DatePicker } from "@packages/jds/ui";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  AdStatsView,
  PLACEMENT_OPTIONS,
  presetRange,
  STATS_PRESET_LABELS,
  type StatsPreset,
  type StatsRange,
  useAdStats,
  validateRange,
} from "@/features/ads";

type Placement = v2AdminModel.GetAdminAdStatsPlacement;

/**
 * 제휴 광고 성과. root 전용 화면이다.
 *
 * 노출은 카드가 절반 이상 1초 넘게 보인 경우만 센다(web `use-ad-log.ts`).
 * 실제 구매(전환)는 우리가 알 수 없으므로 쿠팡 파트너스 리포트에서 본다.
 * 그 리포트는 구좌를 모르므로, 구좌별 성과는 이 화면의 노출·클릭으로 판단한다.
 */
export const AdsStatsPage = () => {
  const [range, setRange] = useState<StatsRange>(() => presetRange("30d"));
  const [placement, setPlacement] = useState<Placement | "">("");

  const rangeError = validateRange(range);
  const { data, isLoading, isError, isFetching } = useAdStats(
    { ...range, ...(placement && { placement }) },
    { enabled: rangeError === null },
  );

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <h1 className="text-xl font-bold">제휴 광고 성과</h1>
        <p className="text-sm text-neutral-600">
          기간 안에 광고가 얼마나 보이고 눌렸는지입니다. 오늘 발생한 기록까지
          들어가며, 날짜는 한국 시간 기준입니다.
        </p>
        <ul className="list-disc pl-5 text-xs text-neutral-500">
          <li>
            노출은 광고가 화면에 절반 이상 1초 넘게 보인 경우만 셉니다. 광고
            업계의 조회 가능 노출(viewable impression) 기준과 같습니다.
          </li>
          <li>
            노출률이 낮으면 스크롤이 광고까지 닿지 않는 것이니 자리를, 노출률은
            높은데 클릭률이 낮으면 상품을 바꿔 보세요.
          </li>
          <li>
            실린 횟수와 5초 이상 본 비율은 2027년 1월 11일부터 기록합니다. 그
            전의 노출에는 1초가 안 되게 스친 것이 섞이고 이어서 본 글의 노출은
            빠져 있어, 이후 숫자와 바로 견주기 어렵습니다.
          </li>
          <li>
            광고 차단기를 쓰는 방문자의 기록은 빠질 수 있어 실제보다 적게 잡힐
            수 있습니다.
          </li>
          <li>
            실제 구매(수수료)는 쿠팡 파트너스 리포트에서 확인하세요. 그 리포트는
            구좌를 구분하지 않으므로, 구좌별 비교는 이 화면의 클릭으로 합니다.
          </li>
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(STATS_PRESET_LABELS) as StatsPreset[]).map((preset) => {
            const next = presetRange(preset);
            const selected = next.from === range.from && next.to === range.to;
            return (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={selected ? "default" : "outline"}
                aria-pressed={selected}
                onClick={() => setRange(next)}
              >
                {STATS_PRESET_LABELS[preset]}
              </Button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">시작일</span>
            <DatePicker
              value={range.from}
              max={range.to || undefined}
              onChange={(from) => setRange((prev) => ({ ...prev, from }))}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">종료일</span>
            <DatePicker
              value={range.to}
              min={range.from || undefined}
              onChange={(to) => setRange((prev) => ({ ...prev, to }))}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">구좌</span>
            <select
              value={placement}
              onChange={(event) =>
                setPlacement(event.target.value as Placement | "")
              }
              className="border-input h-9 rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="">전체</option>
              {PLACEMENT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {isFetching && !isLoading && (
            <span className="pb-2 text-xs text-neutral-500">갱신 중…</span>
          )}
        </div>

        {rangeError && <p className="text-sm text-red-600">{rangeError}</p>}
      </section>

      {rangeError === null &&
        (isLoading ? (
          <p className="text-sm text-neutral-500">불러오는 중…</p>
        ) : isError || !data ? (
          <p className="text-sm text-red-600">
            성과를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.
          </p>
        ) : (
          <AdStatsView stats={data} singlePlacement={placement !== ""} />
        ))}
    </div>
  );
};
