import { describe, expect, it } from "vitest";

import { getUserLabel } from "./get-user-label";

describe("getUserLabel", () => {
  it("이름이 있으면 이름(기수)", () => {
    expect(
      getUserLabel({
        id: 1,
        email: "a@example.com",
        additionalInfo: { name: "홍길동", generation: 32 },
      }),
    ).toBe("홍길동 (32기)");
  });

  it("기수가 없으면 이름만", () => {
    expect(
      getUserLabel({ id: 1, email: null, additionalInfo: { name: "홍길동" } }),
    ).toBe("홍길동");
  });

  it("이름이 없으면 이메일", () => {
    expect(
      getUserLabel({ id: 1, email: "a@example.com", additionalInfo: null }),
    ).toBe("a@example.com");
  });

  it("이름도 이메일도 없는 이관 회원은 회원 #id", () => {
    expect(getUserLabel({ id: 42, email: null, additionalInfo: null })).toBe(
      "회원 #42",
    );
  });
});
