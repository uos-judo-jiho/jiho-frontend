import { describe, expect, it } from "vitest";

import { actorName, describeChanges } from "./describe";
import { parseAuditSearch } from "./search";

describe("describeChanges", () => {
  it("수정은 이전 값과 새 값을 읽기 쉽게 보인다", () => {
    expect(
      describeChanges({
        before: { amount: 4500, method: null, category: "식비" },
        after: { amount: 45000, method: "CARD", category: "교통비" },
      }).map(({ label, before, value }) => [label, before, value]),
    ).toEqual([
      ["금액", "4,500원", "45,000원"],
      ["거래구분", "없음", "체크카드결제"],
      ["분류", "식비", "교통비"],
    ]);
  });

  it("만들기와 지우기는 값만, 빈 항목은 빼고 보인다", () => {
    expect(
      describeChanges({
        before: { amount: 1000, description: null, positions: [] },
        after: null,
      }),
    ).toEqual([{ key: "amount", label: "금액", value: "1,000원" }]);
    expect(describeChanges({ before: null, after: null })).toEqual([]);
  });

  it("영수증을 바꾸면 주소 대신 바뀌었다고 적는다", () => {
    expect(
      describeChanges({ before: { imageUrl: "a" }, after: { imageUrl: "b" } }),
    ).toEqual([{ key: "imageUrl", label: "이미지", value: "바뀜" }]);
  });

  it("개인정보는 바뀐 항목의 이름만 보인다", () => {
    expect(
      describeChanges({ before: {}, after: { privateFields: ["전화번호"] } }),
    ).toEqual([
      { key: "privateFields", label: "바뀐 개인정보", value: "전화번호" },
    ]);
  });

  it("모르는 항목과 값도 그대로 보인다", () => {
    expect(
      describeChanges({
        before: null,
        after: { extra: { a: 1 }, role: "new" },
      }),
    ).toEqual([
      { key: "extra", label: "extra", value: '{"a":1}' },
      { key: "role", label: "권한", value: "new" },
    ]);
  });
});

describe("actorName", () => {
  it("이름이 없으면 번호로 부른다", () => {
    const actor = { id: 3, name: null, generation: null, major: null };
    expect(actorName({ actor: { ...actor, graduated: false } })).toBe(
      "회원 #3",
    );
    expect(actorName({ actor: null })).toBe("알 수 없음");
  });
});

describe("parseAuditSearch", () => {
  it("맞는 값만 남긴다", () => {
    expect(
      parseAuditSearch({
        from: "2026-12-01",
        to: "2026-12-30",
        actorId: 3,
        targetType: "ACCOUNTING",
        targetId: "12",
      }),
    ).toEqual({
      from: "2026-12-01",
      to: "2026-12-30",
      actorId: 3,
      targetType: "ACCOUNTING",
      targetId: 12,
    });
  });

  it("잘못된 값과 종류 없는 번호는 undefined 로 덮어쓴다", () => {
    const parsed = parseAuditSearch({
      from: "x",
      actorId: "-1",
      targetType: "toString",
      targetId: 1,
    });
    expect(Object.keys(parsed)).toEqual(
      expect.arrayContaining(["from", "to", "actorId", "targetType"]),
    );
    expect(Object.values(parsed).every((v) => v === undefined)).toBe(true);
  });
});
