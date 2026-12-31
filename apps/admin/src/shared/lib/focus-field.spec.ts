import { afterEach, expect, it, vi } from "vitest";

import { focusField } from "./focus-field";

afterEach(() => {
  document.body.innerHTML = "";
});

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

it("항목을 화면에 보이게 하고, 잘못된 입력란에 커서를 넣는다", async () => {
  document.body.innerHTML = `
    <div data-field="title"><input id="title" /></div>
    <div data-field="tags">
      <input id="tagInput" /><input id="tag0" aria-invalid="true" />
    </div>`;
  const scroll = vi.fn();
  document.querySelector<HTMLElement>('[data-field="tags"]')!.scrollIntoView =
    scroll;

  focusField("tags");
  await frame();

  expect(document.activeElement?.id).toBe("tag0");
  expect(scroll).toHaveBeenCalledOnce();
});

it("입력란이 버튼뿐인 항목(달력)은 버튼에 커서를 넣는다", async () => {
  document.body.innerHTML = `<div data-field="dateTime"><button id="date"></button></div>`;

  focusField("dateTime");
  await frame();

  expect(document.activeElement?.id).toBe("date");
});
