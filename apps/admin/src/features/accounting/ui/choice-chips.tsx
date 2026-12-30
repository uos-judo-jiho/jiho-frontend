import { Button } from "@/components/ui/button";

type ChoiceChipsProps<T extends string | number> = {
  legend: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
};

/** 하나를 고르는 칩. 휴대폰에서 목록을 여닫지 않고 한 번에 누른다 */
export const ChoiceChips = <T extends string | number>({
  legend,
  options,
  value,
  onChange,
}: ChoiceChipsProps<T>) => (
  <fieldset>
    <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          size="lg"
          variant={option.value === value ? "default" : "outline"}
          aria-pressed={option.value === value}
          className="rounded-full px-4"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  </fieldset>
);
