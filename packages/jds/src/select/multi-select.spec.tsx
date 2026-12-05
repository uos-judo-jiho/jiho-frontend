import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { MultiSelect } from "./multi-select";

const OPTIONS = [
  { value: "a", label: "글 상세 하단" },
  { value: "b", label: "유도 기술 페이지 하단" },
  { value: "c", label: "홈" },
] as const;

type Value = (typeof OPTIONS)[number]["value"];

/** 실제 폼처럼 값을 들고 있는 래퍼 */
const Controlled = ({
  initial = [],
  onChange = vi.fn(),
}: {
  initial?: Value[];
  onChange?: (value: Value[]) => void;
}) => {
  const [value, setValue] = useState<Value[]>(initial);
  return (
    <MultiSelect
      aria-label="구좌"
      options={OPTIONS}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
      placeholder="구좌 선택"
    />
  );
};

const combobox = () => screen.getByRole("combobox", { name: "구좌" });

describe("MultiSelect", () => {
  it("아무것도 고르지 않으면 placeholder, 고르면 칩으로 보인다", () => {
    const { rerender } = render(
      <MultiSelect
        aria-label="구좌"
        options={OPTIONS}
        value={[]}
        onChange={vi.fn()}
        placeholder="구좌 선택"
      />,
    );
    expect(screen.getByText("구좌 선택")).toBeTruthy();

    rerender(
      <MultiSelect
        aria-label="구좌"
        options={OPTIONS}
        value={["b"]}
        onChange={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "유도 기술 페이지 하단 빼기" }),
    ).toBeTruthy();
  });

  it("목록에서 여러 개를 연달아 고를 수 있고, 값은 options 순서로 돌려준다", async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);

    await userEvent.click(combobox());
    await userEvent.click(screen.getByRole("option", { name: "홈" }));
    // 고른 뒤에도 목록이 열려 있다
    await userEvent.click(screen.getByRole("option", { name: "글 상세 하단" }));

    expect(onChange).toHaveBeenLastCalledWith(["a", "c"]);
    expect(
      screen
        .getByRole("option", { name: "글 상세 하단" })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });

  it("고른 항목을 다시 누르면 빠진다", async () => {
    const onChange = vi.fn();
    render(<Controlled initial={["a", "b"]} onChange={onChange} />);

    await userEvent.click(combobox());
    await userEvent.click(screen.getByRole("option", { name: "글 상세 하단" }));
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
  });

  it("칩의 ✕ 는 하나를, 오른쪽 ✕ 는 전부를 뺀다", async () => {
    const onChange = vi.fn();
    render(<Controlled initial={["a", "b"]} onChange={onChange} />);

    await userEvent.click(
      screen.getByRole("button", { name: "글 상세 하단 빼기" }),
    );
    expect(onChange).toHaveBeenLastCalledWith(["b"]);

    await userEvent.click(screen.getByRole("button", { name: "모두 빼기" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("키보드만으로 열고, 옮기고, 고르고, 닫는다", async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);

    combobox().focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(combobox().getAttribute("aria-expanded")).toBe("true");

    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["b"]);

    await userEvent.keyboard("{Escape}");
    expect(combobox().getAttribute("aria-expanded")).toBe("false");

    // 닫힌 상태의 Backspace 는 마지막 칩을 뺀다
    await userEvent.keyboard("{Backspace}");
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("바깥을 누르면 닫힌다", async () => {
    render(
      <div>
        <Controlled />
        <button type="button">바깥</button>
      </div>,
    );

    await userEvent.click(combobox());
    expect(screen.getByRole("listbox")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "바깥" }));
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
