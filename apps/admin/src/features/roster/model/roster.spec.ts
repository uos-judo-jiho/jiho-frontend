import { describe, expect, it } from "vitest";

import type { RosterMember } from "../api";
import {
  attendanceLabel,
  identityLabel,
  matchesFor,
  parseOptionalNumber,
} from "./roster";

describe("명부 표시", () => {
  it("아는 것만 적는다", () => {
    expect(identityLabel({ generation: 40, entryYear: 7 })).toBe(
      "40기 · 07학번",
    );
    expect(identityLabel({ generation: null, entryYear: null })).toBe("");
    expect(
      attendanceLabel({
        sessionCount: 2,
        firstAttendedAt: "2022-03-02",
        lastAttendedAt: "2024-04-01",
      }),
    ).toBe("훈련 2회 (2022.03~2024.04)");
    expect(
      attendanceLabel({
        sessionCount: 0,
        firstAttendedAt: null,
        lastAttendedAt: null,
      }),
    ).toBe("훈련 기록 없음");
  });

  it("빈 칸과 잘못 적은 값을 구별한다", () => {
    const range = { min: 0, max: 99 };
    expect(parseOptionalNumber(" ", range)).toBeNull();
    expect(parseOptionalNumber("0", range)).toBe(0);
    for (const wrong of ["2024", "-1", "1.5", "이십사"]) {
      expect(parseOptionalNumber(wrong, range)).toBeUndefined();
    }
  });

  it("추천에 이 회원이 있는 사람만 고른다", () => {
    const person = (id: number, userIds: number[]) =>
      ({
        id,
        candidates: userIds.map((userId) => ({ user: { id: userId } })),
      }) as RosterMember;
    const roster = [person(1, [7, 8]), person(2, [8])];
    expect(matchesFor(roster, 7).map(({ person }) => person.id)).toEqual([1]);
    expect(matchesFor(undefined, 7)).toEqual([]);
  });
});
