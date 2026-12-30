import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import type { AccountingSummary } from "../api";
import { niceTicks } from "../lib/chart-scale";
import { formatWon, formatWonShort } from "../lib/format-won";
import { EXPENSE_COLOR, INCOME_COLOR, NET_COLOR } from "./series-colors";
import { SummaryTable } from "./summary-table";

const HEIGHT = 260;
const MARGIN = { top: 12, right: 8, bottom: 28, left: 56 };
const TOOLTIP_WIDTH = 176;

/** 월별 수입·지출 막대와 순액 선. 단위가 같아 축 하나를 함께 쓴다 */
export const MonthlyTrend = ({ summary }: { summary: AccountingSummary }) => (
  <section className="flex flex-col gap-3">
    <h2 className="text-lg font-semibold">월별 추이</h2>
    {summary.groups.every((group) => group.count === 0) ? (
      <p className="text-sm text-neutral-500">이 기간에 기록이 없습니다.</p>
    ) : (
      <>
        <Legend />
        <Chart groups={summary.groups} />
        <details>
          <summary className="cursor-pointer text-sm text-neutral-600">
            표로 보기
          </summary>
          <SummaryTable groups={summary.groups} labelHeader="월" />
        </details>
      </>
    )}
  </section>
);

const Legend = () => (
  <ul className="flex gap-4 text-xs text-neutral-600">
    <li className="flex items-center gap-1.5">
      <span className="size-2.5" style={{ backgroundColor: INCOME_COLOR }} />
      수입
    </li>
    <li className="flex items-center gap-1.5">
      <span className="size-2.5" style={{ backgroundColor: EXPENSE_COLOR }} />
      지출
    </li>
    <li className="flex items-center gap-1.5">
      <span className="h-0.5 w-4" style={{ backgroundColor: NET_COLOR }} />
      순액
    </li>
  </ul>
);

/** 위쪽 모서리만 둥근 막대. 바닥(0)에 닿는 쪽은 각지게 둔다 */
const barPath = (x: number, y: number, width: number, height: number) => {
  const r = Math.min(4, width / 2, height);
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
};

const Chart = ({ groups }: { groups: AccountingSummary["groups"] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);

  // viewBox 로 늘리면 글자까지 커지므로 실제 폭을 재서 그린다
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const band = plotWidth / groups.length;

  const ticks = niceTicks(groups.flatMap((g) => [g.income, g.expense, g.net]));
  const min = ticks[0];
  const max = ticks[ticks.length - 1];
  const y = (value: number) =>
    MARGIN.top + ((max - value) / (max - min)) * plotHeight;
  const center = (index: number) => MARGIN.left + band * (index + 0.5);

  const gap = band >= 12 ? 2 : 0;
  const barWidth = Math.min(24, Math.max(1, (band * 0.7 - gap) / 2));
  // 월 이름이 겹치지 않을 만큼만 건너뛰며 적는다
  const labelEvery = Math.ceil(56 / band);

  // 기간이 짧아지면 가리키던 달이 없어질 수 있다
  const selected =
    active !== null && active < groups.length
      ? { index: active, group: groups[active] }
      : null;

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const offset =
      event.clientX -
      event.currentTarget.getBoundingClientRect().left -
      MARGIN.left;
    const index = Math.floor(offset / band);
    setActive(Math.min(groups.length - 1, Math.max(0, index)));
  };

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((prev) =>
      Math.min(groups.length - 1, Math.max(0, (prev ?? -1) + step)),
    );
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label="월별 수입, 지출, 순액 차트. 좌우 화살표 키로 달을 옮길 수 있습니다."
        tabIndex={0}
        className="block max-w-full rounded outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((prev) => prev ?? 0)}
        onBlur={() => setActive(null)}
        onKeyDown={handleKeyDown}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={MARGIN.left}
              x2={width - MARGIN.right}
              y1={y(tick)}
              y2={y(tick)}
              className={tick === 0 ? "stroke-neutral-400" : "stroke-gray-200"}
            />
            <text
              x={MARGIN.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-neutral-500 text-[11px] tabular-nums"
            >
              {formatWonShort(tick)}
            </text>
          </g>
        ))}

        {selected && (
          <rect
            x={MARGIN.left + band * selected.index}
            y={MARGIN.top}
            width={band}
            height={plotHeight}
            className="fill-neutral-500/10"
          />
        )}

        {groups.map((group, index) => (
          <g key={group.key}>
            {group.income > 0 && (
              <path
                d={barPath(
                  center(index) - gap / 2 - barWidth,
                  y(group.income),
                  barWidth,
                  y(0) - y(group.income),
                )}
                fill={INCOME_COLOR}
              />
            )}
            {group.expense > 0 && (
              <path
                d={barPath(
                  center(index) + gap / 2,
                  y(group.expense),
                  barWidth,
                  y(0) - y(group.expense),
                )}
                fill={EXPENSE_COLOR}
              />
            )}
            {index % labelEvery === 0 && (
              <text
                x={center(index)}
                y={HEIGHT - 8}
                textAnchor="middle"
                className="fill-neutral-500 text-[11px] tabular-nums"
              >
                {group.label}
              </text>
            )}
          </g>
        ))}

        <polyline
          points={groups.map((g, i) => `${center(i)},${y(g.net)}`).join(" ")}
          fill="none"
          stroke={NET_COLOR}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {groups.map(
          (group, index) =>
            (band >= 16 || index === selected?.index) && (
              <circle
                key={group.key}
                cx={center(index)}
                cy={y(group.net)}
                r={4}
                fill={NET_COLOR}
                stroke="white"
                strokeWidth={2}
              />
            ),
        )}
      </svg>

      {selected && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 rounded-md border border-gray-200 bg-white p-3 text-xs shadow-md"
          style={{
            width: TOOLTIP_WIDTH,
            // 가리킨 달을 가리지 않게 옆에 두고, 오른쪽이 모자라면 왼쪽으로 넘긴다
            left:
              center(selected.index) + band / 2 + 8 + TOOLTIP_WIDTH <= width
                ? center(selected.index) + band / 2 + 8
                : Math.max(
                    0,
                    center(selected.index) - band / 2 - 8 - TOOLTIP_WIDTH,
                  ),
          }}
        >
          <p className="mb-1.5 text-neutral-500">{selected.group.label}</p>
          <dl className="flex flex-col gap-1">
            {[
              {
                label: "수입",
                value: selected.group.income,
                color: INCOME_COLOR,
              },
              {
                label: "지출",
                value: selected.group.expense,
                color: EXPENSE_COLOR,
              },
              { label: "순액", value: selected.group.net, color: NET_COLOR },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-2">
                <span
                  className="h-0.5 w-3"
                  style={{ backgroundColor: color }}
                />
                <dt className="text-neutral-500">{label}</dt>
                <dd className="ml-auto font-semibold tabular-nums">
                  {formatWon(value)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
};
