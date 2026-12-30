import { DatePicker } from "@packages/jds/ui";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  type Period,
  PERIOD_PRESET_LABELS,
  type PeriodPreset,
  presetPeriod,
  validatePeriod,
} from "@/shared/lib/period";

type PeriodPickerProps = {
  value: Period;
  onChange: (period: Period) => void;
  /** 달력과 같은 줄의 오른쪽 끝에 두는 것 (내보내기 버튼 등) */
  action?: ReactNode;
};

/** 기간 버튼과 시작일·종료일 달력 */
export const PeriodPicker = ({
  value,
  onChange,
  action,
}: PeriodPickerProps) => {
  const error = validatePeriod(value);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(PERIOD_PRESET_LABELS) as PeriodPreset[]).map((preset) => {
          const next = presetPeriod(preset);
          const selected = next.from === value.from && next.to === value.to;
          return (
            <Button
              key={preset}
              type="button"
              size="sm"
              variant={selected ? "default" : "outline"}
              aria-pressed={selected}
              onClick={() => onChange(next)}
            >
              {PERIOD_PRESET_LABELS[preset]}
            </Button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">시작일</span>
            <DatePicker
              value={value.from}
              max={value.to || undefined}
              onChange={(from) => onChange({ ...value, from })}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">종료일</span>
            <DatePicker
              value={value.to}
              min={value.from || undefined}
              onChange={(to) => onChange({ ...value, to })}
            />
          </label>
        </div>
        {action}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </section>
  );
};
