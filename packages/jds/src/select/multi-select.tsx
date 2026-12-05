import { useEffect, useId, useRef, useState } from "react";

export type MultiSelectOption<T extends string = string> = {
  value: T;
  label: string;
};

export type MultiSelectProps<T extends string = string> = {
  options: readonly MultiSelectOption<T>[];
  /** 고른 값들. 순서는 `options` 순서로 맞춰 돌려준다 */
  value: readonly T[];
  onChange: (value: T[]) => void;
  /** 아무것도 고르지 않았을 때 보이는 글자 */
  placeholder?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  className?: string;
};

/**
 * 여러 값을 고르는 드롭다운.
 *
 * 고른 값은 칩으로 보이고 칩의 ✕ 로 하나씩, 오른쪽 ✕ 로 한꺼번에 뺀다. 목록에서
 * 고른 항목은 강조되고, 다시 누르면 빠진다. 여러 개를 연달아 고르는 일이 많아
 * **고를 때 목록을 닫지 않는다** — 닫는 것은 바깥 클릭·Esc·Tab.
 *
 * ## 접근성
 *
 * 펼침 버튼이 `combobox` 이고, 목록은 `listbox`(`aria-multiselectable`)다. 초점은
 * 버튼에 머문 채 `aria-activedescendant` 로 "지금 가리키는 항목"을 알린다 —
 * 항목마다 초점을 옮기면 스크린 리더가 목록을 다시 읽어 시끄럽다.
 *
 * | 키 | 동작 |
 * |---|---|
 * | ↓ / ↑ | 닫혀 있으면 연다. 열려 있으면 가리키는 항목을 옮긴다 |
 * | Home / End | 처음 / 마지막 항목 |
 * | Enter / Space | 가리키는 항목을 고르거나 뺀다 (닫혀 있으면 연다) |
 * | Esc | 닫는다 |
 * | Backspace | (닫혀 있을 때) 마지막 칩을 뺀다 |
 *
 * DatePicker 와 같은 이유로 native `<select multiple>` 을 쓰지 않는다 — 브라우저마다
 * 모양이 다르고, 특히 데스크톱에서 Ctrl/Cmd 를 눌러야 여러 개를 고를 수 있어
 * 운영진 대부분이 쓰는 법을 모른다.
 */
export const MultiSelect = <T extends string = string>({
  options,
  value,
  onChange,
  placeholder = "선택",
  id,
  disabled = false,
  required = false,
  className,
  ...aria
}: MultiSelectProps<T>) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const optionId = (index: number) => `${listId}-option-${index}`;

  const selected = new Set<string>(value);
  const selectedOptions = options.filter((option) =>
    selected.has(option.value),
  );

  /** `options` 순서로 돌려준다 — 누른 순서에 따라 값의 순서가 달라지지 않게 */
  const emit = (next: Set<string>) =>
    onChange(
      options
        .filter((option) => next.has(option.value))
        .map((option) => option.value),
    );

  const toggle = (optionValue: T) => {
    const next = new Set(selected);
    if (next.has(optionValue)) next.delete(optionValue);
    else next.add(optionValue);
    emit(next);
  };

  const remove = (optionValue: T) => {
    const next = new Set(selected);
    next.delete(optionValue);
    emit(next);
    // 칩을 지우면 그 버튼이 사라지므로 초점을 펼침 버튼으로 돌려 둔다
    triggerRef.current?.focus();
  };

  const openList = () => {
    if (disabled) return;
    // 처음 고른 항목(없으면 맨 위)을 가리키며 연다
    const firstSelected = options.findIndex((option) =>
      selected.has(option.value),
    );
    setActiveIndex(firstSelected >= 0 ? firstSelected : 0);
    setOpen(true);
  };

  // 바깥을 누르면 닫는다. 초점은 되돌리지 않는다 (DatePicker 와 같은 이유)
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        if (!open) return openList();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActiveIndex((index) => Math.min(last, Math.max(0, index + step)));
        return;
      }
      case "Home":
      case "End":
        if (!open) return;
        event.preventDefault();
        setActiveIndex(event.key === "Home" ? 0 : last);
        return;
      case "Enter":
      case " ": {
        event.preventDefault();
        if (!open) return openList();
        const option = options[activeIndex];
        if (option) toggle(option.value);
        return;
      }
      case "Escape":
        if (!open) return;
        event.preventDefault();
        setOpen(false);
        return;
      case "Tab":
        setOpen(false);
        return;
      case "Backspace": {
        if (open) return;
        const lastSelected = selectedOptions.at(-1);
        if (lastSelected) {
          event.preventDefault();
          remove(lastSelected.value);
        }
        return;
      }
    }
  };

  return (
    <div
      ref={rootRef}
      className={className ? `jds-multiselect ${className}` : "jds-multiselect"}
      data-disabled={disabled || undefined}
    >
      <div
        className="jds-multiselect-control"
        data-open={open || undefined}
        data-invalid={aria["aria-invalid"] || undefined}
        // 칩 사이 빈 곳을 눌러도 열린다 (칩·버튼 자체의 클릭은 각자 처리)
        onPointerDown={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          triggerRef.current?.focus();
          if (open) setOpen(false);
          else openList();
        }}
      >
        {selectedOptions.length > 0 && (
          <ul className="jds-multiselect-chips" aria-label="고른 항목">
            {selectedOptions.map((option) => (
              <li key={option.value} className="jds-multiselect-chip">
                <span>{option.label}</span>
                <button
                  type="button"
                  className="jds-multiselect-chip-remove"
                  aria-label={`${option.label} 빼기`}
                  disabled={disabled}
                  onClick={() => remove(option.value)}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          className="jds-multiselect-trigger"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? optionId(activeIndex) : undefined}
          aria-required={required || undefined}
          {...aria}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
        >
          {selectedOptions.length === 0 ? (
            <span data-placeholder>{placeholder}</span>
          ) : (
            <span className="jds-sr-only">
              {selectedOptions.length}개 선택됨
            </span>
          )}
        </button>

        {selectedOptions.length > 0 && (
          <button
            type="button"
            className="jds-multiselect-clear"
            aria-label="모두 빼기"
            disabled={disabled}
            onClick={() => {
              onChange([]);
              triggerRef.current?.focus();
            }}
          >
            ✕
          </button>
        )}

        <span
          aria-hidden
          className="jds-multiselect-caret"
          data-open={open || undefined}
        >
          ▾
        </span>
      </div>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          className="jds-multiselect-list"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={selected.has(option.value)}
              data-active={index === activeIndex || undefined}
              className="jds-multiselect-option"
              // 누르는 순간 펼침 버튼의 초점을 빼앗지 않게 한다
              onPointerDown={(event) => event.preventDefault()}
              onPointerEnter={() => setActiveIndex(index)}
              onClick={() => toggle(option.value)}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
