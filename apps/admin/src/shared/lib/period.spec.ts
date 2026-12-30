import { describe, expect, it } from "vitest";

import {
  parsePeriodSearch,
  periodFromSearch,
  presetPeriod,
  validatePeriod,
} from "./period";

describe("presetPeriod", () => {
  it("이번 달·올해는 첫날부터 오늘까지 (지역 날짜 기준)", () => {
    // UTC 로 바꾸면 전날이 되는 시각
    const today = new Date(2026, 11, 5, 0, 30);
    expect(presetPeriod("thisMonth", today)).toEqual({
      from: "2026-12-01",
      to: "2026-12-05",
    });
    expect(presetPeriod("thisYear", today)).toEqual({
      from: "2026-01-01",
      to: "2026-12-05",
    });
  });

  it("최근 N개월은 오늘까지 꼭 N개월이다", () => {
    const today = new Date(2026, 11, 30);
    expect(presetPeriod("last3Months", today).from).toBe("2026-10-01");
    expect(presetPeriod("last6Months", today).from).toBe("2026-07-01");
    // 짧은 달로 넘어가도 다음 달로 밀리지 않는다
    expect(presetPeriod("last3Months", new Date(2027, 4, 31)).from).toBe(
      "2027-03-01",
    );
  });

  it.each([
    [new Date(2026, 2, 1), "2026-03-01"],
    [new Date(2026, 7, 31), "2026-03-01"],
    [new Date(2026, 8, 1), "2026-09-01"],
    // 1·2월은 지난해 9월에 시작한 학기
    [new Date(2027, 1, 28), "2026-09-01"],
  ])("이번 학기 시작일 (%s)", (today, from) => {
    expect(presetPeriod("thisSemester", today).from).toBe(from);
  });
});

describe("validatePeriod", () => {
  it("빈 날짜, 뒤집힌 기간, 120개월 초과를 막는다", () => {
    expect(validatePeriod({ from: "2026-12-01", to: "2026-12-01" })).toBeNull();
    expect(validatePeriod({ from: "2017-01-01", to: "2026-12-31" })).toBeNull();
    expect(validatePeriod({ from: "", to: "2026-12-01" })).not.toBeNull();
    expect(
      validatePeriod({ from: "2026-12-02", to: "2026-12-01" }),
    ).not.toBeNull();
    expect(
      validatePeriod({ from: "2016-12-31", to: "2026-12-01" }),
    ).not.toBeNull();
  });
});

describe("주소의 기간", () => {
  it("날짜 두 개가 모두 맞을 때만 쓰고, 아니면 이번 학기", () => {
    const period = { from: "2026-03-01", to: "2026-03-31" };
    expect(periodFromSearch(parsePeriodSearch(period))).toEqual(period);
    expect(parsePeriodSearch({ from: "2026-03-01" })).toEqual({});
    expect(parsePeriodSearch({ from: "어제", to: "2026-03-31" })).toEqual({});
    expect(periodFromSearch({})).toEqual(presetPeriod("thisSemester"));
  });
});
