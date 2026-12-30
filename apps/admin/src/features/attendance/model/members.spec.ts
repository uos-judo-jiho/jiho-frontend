import { describe, expect, it } from "vitest";

import type { AttendanceMember } from "../api";
import { generationsOf, type MemberFilter, selectMembers } from "./members";

const member = (
  name: string,
  count: number,
  generation: number | null = 40,
  graduated = false,
): AttendanceMember => ({
  user: { id: count, name, generation, major: null, graduated },
  count,
  rate: 0,
  lastAttendedAt: null,
});

const MEMBERS = [
  member("나래", 3),
  member("가람", 3),
  member("다온", 1, 41),
  member("졸업", 5, 30, true),
  member("미정", 0, null),
];

const names = (filter: Partial<MemberFilter>) =>
  selectMembers(MEMBERS, {
    generation: null,
    includeGraduates: false,
    sort: "most",
    ...filter,
  }).map(({ user }) => user.name);

describe("selectMembers", () => {
  it("횟수가 같으면 이름순으로 세우고, 졸업생은 켰을 때만 넣는다", () => {
    expect(names({})).toEqual(["가람", "나래", "다온", "미정"]);
    expect(names({ includeGraduates: true })[0]).toBe("졸업");
    expect(names({ sort: "least" })).toEqual(["미정", "다온", "가람", "나래"]);
  });

  it("기수로 거른다", () => {
    expect(names({ generation: 41 })).toEqual(["다온"]);
  });
});

it("기수는 겹치지 않게, 최근 기수부터 준다", () => {
  expect(generationsOf(MEMBERS)).toEqual([41, 40, 30]);
});
