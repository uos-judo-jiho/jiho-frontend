import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it } from "vitest";

import { type InputSpec, SpecInput, validateSpec } from ".";

const text: InputSpec = {
  multiline: false,
  inputMode: "text",
  digitsOnly: false,
  mask: null,
  maxLength: 200,
  pattern: null,
  patternMessage: null,
  placeholder: "",
  autoComplete: null,
};
const phone: InputSpec = {
  ...text,
  inputMode: "tel",
  digitsOnly: true,
  mask: "###-####-####",
  maxLength: 11,
  pattern: "^010\\d{8}$",
  patternMessage: "전화번호를 확인해 주세요.",
};
const studentId: InputSpec = {
  ...phone,
  inputMode: "numeric",
  mask: null,
  maxLength: 10,
  pattern: "^\\d{10}$",
};

const Field = ({
  spec,
  initial = "",
}: {
  spec: InputSpec;
  initial?: string;
}) => {
  const [value, setValue] = useState(initial);
  return (
    <>
      <SpecInput
        aria-label="답"
        spec={spec}
        value={value}
        onChange={setValue}
      />
      <output>{value}</output>
    </>
  );
};
const box = () => screen.getByRole<HTMLInputElement>("textbox", { name: "답" });
const saved = () => screen.getByRole("status").textContent;

describe("SpecInput", () => {
  it("전화번호는 숫자만 받아 하이픈을 붙여 보여 주고, 값에는 숫자만 담는다", async () => {
    render(<Field spec={phone} />);
    await userEvent.type(box(), "010a가1234");
    expect(box().value).toBe("010-1234");

    await userEvent.type(box(), "567899");
    expect(box().value).toBe("010-1234-5678");
    expect(saved()).toBe("01012345678");
    expect(box().inputMode).toBe("tel");
  });

  it("하이픈이 섞인 번호를 붙여넣어도 뒷자리가 잘리지 않는다", async () => {
    render(<Field spec={phone} />);
    await userEvent.click(box());
    await userEvent.paste("010-1234-5678");
    expect(saved()).toBe("01012345678");
  });

  it("끝에서 지우면 하이픈에 걸리지 않는다", async () => {
    render(<Field spec={phone} initial="0101" />);
    await userEvent.type(box(), "{Backspace}{Backspace}");
    expect(box().value).toBe("01");
  });

  it("가운데를 고쳐도 커서가 끝으로 튀지 않는다", async () => {
    render(<Field spec={phone} initial="01012345678" />);
    await userEvent.type(box(), "{Backspace}9", {
      initialSelectionStart: 6,
      initialSelectionEnd: 6,
    });
    expect(saved()).toBe("01019345678");
    expect(box().selectionStart).toBe(6);
  });

  it("학번은 숫자 열 자리까지만 받는다", async () => {
    render(<Field spec={studentId} />);
    await userEvent.type(box(), "2026-920001-77");
    expect(box().value).toBe("2026920001");
    expect(box().inputMode).toBe("numeric");
  });

  it("ref 로 입력 요소에 초점을 줄 수 있다", () => {
    for (const multiline of [false, true]) {
      const ref = createRef<HTMLInputElement | HTMLTextAreaElement>();
      const { unmount } = render(
        <SpecInput
          ref={ref}
          aria-label="답"
          spec={{ ...text, multiline }}
          value=""
          onChange={() => {}}
        />,
      );
      ref.current?.focus();
      expect(document.activeElement).toBe(box());
      unmount();
      expect(ref.current).toBeNull();
    }
  });

  it("긴 글은 여러 줄로 받는다", async () => {
    render(<Field spec={{ ...text, multiline: true }} />);
    await userEvent.type(box(), "한 줄{Enter}두 줄");
    expect(box().value).toBe("한 줄\n두 줄");
  });
});

describe("validateSpec", () => {
  it("필수가 아니면 비워도 되고, 쓴 값은 형식을 확인한다", () => {
    expect(validateSpec(phone, "")).toBeNull();
    expect(validateSpec(phone, "", { required: true })).toBe(
      "필수 항목이에요.",
    );
    expect(validateSpec(phone, "0101234")).toBe("전화번호를 확인해 주세요.");
    expect(validateSpec(phone, "01012345678", { required: true })).toBeNull();
  });
});
