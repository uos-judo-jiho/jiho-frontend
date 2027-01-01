import { describe, expect, it } from "vitest";

import {
  findBlankIds,
  isSameForm,
  move,
  newGroup,
  type QuestionGroup,
} from "./form";

const group = (
  id: string,
  title: string,
  labels: string[] = [],
): QuestionGroup => ({
  id,
  title,
  questions: labels.map((label, index) => ({
    id: `${id}-${index}`,
    label,
    type: "text",
    required: true,
  })),
});

describe("모집 폼", () => {
  it("한 칸씩 옮기고, 끝에서는 그대로 둔다", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }];

    expect(move(items, "c", -1).map(({ id }) => id)).toEqual(["a", "c", "b"]);
    expect(move(items, "a", 1).map(({ id }) => id)).toEqual(["b", "a", "c"]);
    expect(move(items, "a", -1)).toBe(items);
    expect(move(items, "c", 1)).toBe(items);
  });

  it("앞뒤 공백만 다르면 바뀌지 않은 것으로 본다", () => {
    const saved = [group("g", "기본 정보", ["이름"])];

    expect(isSameForm(saved, [group("g", " 기본 정보 ", ["이름 "])])).toBe(
      true,
    );
    expect(isSameForm(saved, [group("g", "기본 정보", ["학번"])])).toBe(false);
    expect(
      isSameForm(saved, [
        {
          ...saved[0],
          questions: [{ ...saved[0].questions[0], required: false }],
        },
      ]),
    ).toBe(false);
    expect(
      isSameForm(saved, [
        {
          ...saved[0],
          questions: [{ ...saved[0].questions[0], type: "phone" }],
        },
      ]),
    ).toBe(false);
  });

  it("비어 있는 칸을 보이는 순서대로 찾는다", () => {
    expect(
      findBlankIds([
        group("a", "기본 정보", ["이름", "  "]),
        group("b", "", ["하고 싶은 말"]),
      ]),
    ).toEqual(["a-1", "b"]);
  });

  it("새 그룹에는 빈 질문이 하나 들어 있다", () => {
    const created = newGroup();

    expect(created.questions).toHaveLength(1);
    expect(created.questions[0].id).not.toBe(created.id);
  });
});
