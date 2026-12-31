import { describe, expect, it } from "vitest";

import { remainingLabel } from "./remaining";

describe("remainingLabel", () => {
  const now = new Date("2026-12-31T00:00:00Z");

  it.each([
    ["2027-01-30T00:00:00Z", "30일 뒤 완전히 삭제됩니다"],
    // 방금 지운 글
    ["2027-01-29T23:59:00Z", "30일 뒤 완전히 삭제됩니다"],
    ["2027-01-01T00:00:00Z", "1일 뒤 완전히 삭제됩니다"],
    ["2026-12-31T23:59:00Z", "곧 완전히 삭제됩니다"],
    // 정리 작업은 하루에 한 번 돌아 조금 늦을 수 있다
    ["2026-12-30T20:00:00Z", "곧 완전히 삭제됩니다"],
  ])("%s", (purgeAt, expected) => {
    expect(remainingLabel(purgeAt, now)).toBe(expected);
  });
});
