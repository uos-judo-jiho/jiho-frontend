import { describe, expect, it } from "vitest";

import {
  findPeriodError,
  nextSemesterName,
  toPeriod,
  toPeriodInput,
} from "./period";

const period = { opensAt: "2027-03-02T00:00", closesAt: "2027-03-14T23:59" };

describe("모집 기간", () => {
  it("마감은 고른 1분이 끝날 때까지고, 다시 읽어도 같은 값이다", () => {
    const sent = toPeriod(period);

    expect(new Date(sent.closesAt!).getSeconds()).toBe(59);
    expect(new Date(sent.opensAt!).getSeconds()).toBe(0);
    expect(toPeriodInput(sent)).toEqual(period);
    expect(toPeriod({ opensAt: "", closesAt: "" })).toEqual({
      opensAt: null,
      closesAt: null,
    });
  });

  it("둘 다 비우거나 시작, 마감 순서로 채워야 한다", () => {
    const fieldOf = (change: Partial<typeof period>, questionCount = 3) =>
      findPeriodError({ ...period, ...change }, questionCount)?.field;

    expect(fieldOf({})).toBeUndefined();
    expect(fieldOf({ opensAt: "", closesAt: "" }, 0)).toBeUndefined();
    expect(fieldOf({ opensAt: "" })).toBe("opensAt");
    expect(fieldOf({ closesAt: "" })).toBe("closesAt");
    expect(fieldOf({ closesAt: period.opensAt })).toBe("closesAt");
    expect(fieldOf({}, 0)).toBe("opensAt");
  });

  it("새 폼의 이름으로 다음에 모집할 학기를 권한다", () => {
    expect(nextSemesterName(new Date(2027, 0, 2))).toBe("2027년 1학기");
    expect(nextSemesterName(new Date(2027, 3, 1))).toBe("2027년 2학기");
    expect(nextSemesterName(new Date(2027, 8, 30))).toBe("2027년 2학기");
    expect(nextSemesterName(new Date(2027, 11, 1))).toBe("2028년 1학기");
  });
});
