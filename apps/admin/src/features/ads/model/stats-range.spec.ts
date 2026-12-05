import { describe, expect, it } from "vitest";

import { formatCtr, presetRange, validateRange } from "./stats-range";

// 2026-12-05 00:30 (지역 시간) — UTC 로 바꾸면 전날이 되는 시각
const TODAY = new Date(2026, 11, 5, 0, 30);

describe("presetRange", () => {
  it("오늘을 포함해 N 일을 센다 (지역 날짜 기준)", () => {
    expect(presetRange("7d", TODAY)).toEqual({
      from: "2026-11-29",
      to: "2026-12-05",
    });
    expect(presetRange("30d", TODAY)).toEqual({
      from: "2026-11-06",
      to: "2026-12-05",
    });
  });

  it("이번 달은 1일부터 오늘까지, 지난 달은 그 달 전체", () => {
    expect(presetRange("thisMonth", TODAY)).toEqual({
      from: "2026-12-01",
      to: "2026-12-05",
    });
    expect(presetRange("lastMonth", TODAY)).toEqual({
      from: "2026-11-01",
      to: "2026-11-30",
    });
    expect(presetRange("lastMonth", new Date(2027, 0, 10))).toEqual({
      from: "2026-12-01",
      to: "2026-12-31",
    });
  });
});

describe("validateRange", () => {
  it("뒤집힌 기간과 366일 초과를 막는다", () => {
    expect(validateRange({ from: "2026-12-01", to: "2026-12-01" })).toBeNull();
    expect(
      validateRange({ from: "2026-12-02", to: "2026-12-01" }),
    ).not.toBeNull();
    expect(validateRange({ from: "2026-01-01", to: "2027-01-01" })).toBeNull();
    expect(
      validateRange({ from: "2026-01-01", to: "2027-01-02" }),
    ).not.toBeNull();
    expect(validateRange({ from: "", to: "2026-12-01" })).not.toBeNull();
  });
});

describe("formatCtr", () => {
  it("노출이 없으면 대시", () => {
    expect(formatCtr(null)).toBe("–");
    expect(formatCtr(3.5)).toBe("3.50%");
  });
});
