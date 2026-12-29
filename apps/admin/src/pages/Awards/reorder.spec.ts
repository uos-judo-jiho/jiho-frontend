import { describe, expect, it } from "vitest";
import { isSameOrder, toReorderItems } from "./reorder";

const awards = [{ id: 10 }, { id: 20 }, { id: 30 }];

describe("toReorderItems", () => {
  it("화면 순서대로 seq 를 1 부터 매긴다", () => {
    expect(toReorderItems(awards)).toEqual([
      { id: 10, seq: 1 },
      { id: 20, seq: 2 },
      { id: 30, seq: 3 },
    ]);
  });

  it("순서를 바꾸면 seq 도 따라 바뀐다", () => {
    expect(toReorderItems([awards[2]!, awards[0]!, awards[1]!])).toEqual([
      { id: 30, seq: 1 },
      { id: 10, seq: 2 },
      { id: 20, seq: 3 },
    ]);
  });

  it("빈 목록은 빈 배열", () => {
    expect(toReorderItems([])).toEqual([]);
  });
});

describe("isSameOrder", () => {
  it("같은 순서면 true", () => {
    expect(isSameOrder(awards, [{ id: 10 }, { id: 20 }, { id: 30 }])).toBe(
      true,
    );
  });

  it("순서가 바뀌면 false", () => {
    expect(isSameOrder(awards, [{ id: 20 }, { id: 10 }, { id: 30 }])).toBe(
      false,
    );
  });

  it("길이가 다르면 false — 다른 탭에서 추가·삭제된 경우", () => {
    expect(isSameOrder(awards, [{ id: 10 }, { id: 20 }])).toBe(false);
  });
});
