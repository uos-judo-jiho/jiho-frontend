import { describe, expect, it } from "vitest";

import { membershipOf } from "./membership";

const now = new Date("2027-03-10T00:00:00Z");
const statusOf = (application: Partial<Parameters<typeof membershipOf>[0]>) =>
  membershipOf(
    { joinedAt: null, joinLinkExpiresAt: null, member: null, ...application },
    now,
  );

describe("membershipOf", () => {
  const joinedAt = "2027-03-08T00:00:00Z";

  it("확정하지 않은 지원자", () => {
    expect(statusOf({})).toBe("applied");
  });

  it("링크를 쓸 수 있는 동안만 기다리는 중이다", () => {
    const joinLinkExpiresAt = "2027-03-10T00:00:01Z";
    expect(statusOf({ joinedAt, joinLinkExpiresAt })).toBe("invited");
    expect(
      statusOf({ joinedAt, joinLinkExpiresAt: "2027-03-10T00:00:00Z" }),
    ).toBe("expired");
    expect(statusOf({ joinedAt })).toBe("expired");
  });

  it("회원과 이어졌으면 가입한 것이다", () => {
    expect(statusOf({ joinedAt, member: { id: 1, name: "김지호" } })).toBe(
      "joined",
    );
  });
});
