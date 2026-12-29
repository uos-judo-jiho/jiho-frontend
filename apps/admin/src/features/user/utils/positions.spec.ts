import { describe, expect, it } from "vitest";
import {
  flattenPositions,
  formatYearMonth,
  hasPositionChanges,
  toPositionsPayload,
  validatePositionRows,
  type PositionHistoryRow,
} from "./positions";

const TREE = [
  {
    id: 1,
    name: "회장",
    role: "president" as const,
    children: [
      { id: 2, name: "훈련 부장", role: "manager" as const },
      {
        id: 3,
        name: "편집 부장",
        role: "manager" as const,
        children: [{ id: 4, name: "편집 부원", role: "staff" as const }],
      },
    ],
  },
];

const row = (over: Partial<PositionHistoryRow> = {}): PositionHistoryRow => ({
  positionId: 2,
  positionName: "훈련 부장",
  startDate: "2025-03",
  endDate: null,
  ...over,
});

describe("flattenPositions", () => {
  it("부모 다음에 자식을 깊이와 함께 펼친다", () => {
    expect(flattenPositions(TREE)).toEqual([
      { id: 1, name: "회장", role: "president", depth: 0 },
      { id: 2, name: "훈련 부장", role: "manager", depth: 1 },
      { id: 3, name: "편집 부장", role: "manager", depth: 1 },
      { id: 4, name: "편집 부원", role: "staff", depth: 2 },
    ]);
  });

  it("빈 트리는 빈 목록", () => {
    expect(flattenPositions([])).toEqual([]);
  });
});

describe("validatePositionRows", () => {
  it("제대로 채운 줄은 통과", () => {
    expect(validatePositionRows([row(), row({ positionId: 3 })])).toBeNull();
  });

  it("직책을 고르지 않으면 막는다", () => {
    expect(validatePositionRows([row({ positionId: 0 })])).toBe(
      "직책을 선택해주세요.",
    );
  });

  it("시작 년월 형식을 지킨다", () => {
    expect(validatePositionRows([row({ startDate: "" })])).toBe(
      "시작 년월을 입력해주세요.",
    );
    expect(validatePositionRows([row({ startDate: "2025-3" })])).toBe(
      "시작 년월을 입력해주세요.",
    );
  });

  it("종료가 시작보다 빠를 수 없다", () => {
    expect(
      validatePositionRows([row({ startDate: "2025-03", endDate: "2025-02" })]),
    ).toBe("종료 년월은 시작 년월보다 빠를 수 없습니다.");
  });

  it("같은 달에 끝나는 것은 허용한다", () => {
    expect(
      validatePositionRows([row({ startDate: "2025-03", endDate: "2025-03" })]),
    ).toBeNull();
  });

  it("같은 직책·같은 시작 년월은 막는다 — 서버가 뒤 줄로 덮어쓴다", () => {
    expect(validatePositionRows([row(), row()])).toBe(
      "같은 직책을 같은 시작 년월로 두 번 넣을 수 없습니다.",
    );
  });

  it("같은 직책이라도 시작 년월이 다르면 허용한다", () => {
    expect(
      validatePositionRows([row(), row({ startDate: "2026-03" })]),
    ).toBeNull();
  });
});

describe("toPositionsPayload", () => {
  it("화면 이름은 빼고 서버가 받는 키만 담는다", () => {
    expect(toPositionsPayload([row({ endDate: "2026-02" })])).toEqual([
      { positionId: 2, startDate: "2025-03", endDate: "2026-02" },
    ]);
  });
});

describe("hasPositionChanges", () => {
  it("그대로면 false", () => {
    expect(hasPositionChanges([row()], [row()])).toBe(false);
  });

  it("종료 년월이 바뀌면 true", () => {
    expect(hasPositionChanges([row()], [row({ endDate: "2026-02" })])).toBe(
      true,
    );
  });

  it("줄이 늘면 true", () => {
    expect(hasPositionChanges([row()], [row(), row({ positionId: 3 })])).toBe(
      true,
    );
  });
});

describe("formatYearMonth", () => {
  it("년월을 한국어로 읽는다", () => {
    expect(formatYearMonth("2026-03")).toBe("2026년 3월");
    expect(formatYearMonth("2026-12")).toBe("2026년 12월");
  });

  it("종료 년월이 없으면 현직", () => {
    expect(formatYearMonth(null)).toBe("현직");
    expect(formatYearMonth("")).toBe("현직");
  });
});
