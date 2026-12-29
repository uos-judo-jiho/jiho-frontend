import { describe, expect, it } from "vitest";
import {
  buildUserInfoPayload,
  hasUserInfoChanges,
  toUserInfoFormValues,
  type UserInfoFormValues,
} from "./build-user-info-payload";

const initial: UserInfoFormValues = {
  name: "김유도",
  generation: 34,
  studentId: "2020920001",
  major: "컴퓨터과학부",
  phoneNumber: "01012345678",
  graduationYear: null,
};

describe("toUserInfoFormValues", () => {
  it("추가 정보가 없는 이관 회원은 빈 값으로 채운다", () => {
    expect(toUserInfoFormValues(null)).toEqual({
      name: "",
      generation: null,
      studentId: "",
      major: "",
      phoneNumber: "",
      graduationYear: null,
    });
  });

  it("null 필드만 빈 값으로 바꾸고 나머지는 그대로 둔다", () => {
    expect(
      toUserInfoFormValues({
        name: "김유도",
        major: null,
        studentId: null,
        phoneNumber: null,
        generation: 34,
        graduationYear: 2026,
      }),
    ).toEqual({
      name: "김유도",
      generation: 34,
      studentId: "",
      major: "",
      phoneNumber: "",
      graduationYear: 2026,
    });
  });
});

describe("buildUserInfoPayload", () => {
  it("바뀐 값이 없으면 빈 객체", () => {
    const payload = buildUserInfoPayload(initial, { ...initial });

    expect(payload).toEqual({});
    expect(hasUserInfoChanges(payload)).toBe(false);
  });

  it("바뀐 키만 담는다", () => {
    const payload = buildUserInfoPayload(initial, {
      ...initial,
      major: "전자전기컴퓨터공학부",
    });

    expect(payload).toEqual({ major: "전자전기컴퓨터공학부" });
    expect(hasUserInfoChanges(payload)).toBe(true);
  });

  it("앞뒤 공백만 다른 값은 바뀐 것으로 보지 않는다", () => {
    expect(
      buildUserInfoPayload(initial, { ...initial, name: " 김유도 " }),
    ).toEqual({});
  });

  it("텍스트를 비우면 빈 문자열을 보낸다 — 잘못 들어간 값을 지울 수 있어야 한다", () => {
    expect(
      buildUserInfoPayload(initial, { ...initial, studentId: "" }),
    ).toEqual({ studentId: "" });
  });

  it("기수를 비우면 보내지 않는다 — 빈 칸은 0 이 아니라 모름이다", () => {
    expect(
      buildUserInfoPayload(initial, { ...initial, generation: null }),
    ).toEqual({});
    expect(
      buildUserInfoPayload(initial, { ...initial, generation: Number.NaN }),
    ).toEqual({});
  });

  it("기수를 바꾸면 숫자로 보낸다", () => {
    expect(
      buildUserInfoPayload(initial, { ...initial, generation: 35 }),
    ).toEqual({ generation: 35 });
  });

  it("졸업 년도는 지울 수 있다 — null 이 재학이라는 뜻이다", () => {
    expect(
      buildUserInfoPayload(
        { ...initial, graduationYear: 2026 },
        { ...initial, graduationYear: null },
      ),
    ).toEqual({ graduationYear: null });
    expect(
      buildUserInfoPayload(
        { ...initial, graduationYear: 2026 },
        { ...initial, graduationYear: Number.NaN },
      ),
    ).toEqual({ graduationYear: null });
  });

  it("직책·등급은 이 폼이 다루지 않으므로 절대 담기지 않는다", () => {
    const payload = buildUserInfoPayload(initial, {
      ...initial,
      name: "김판석",
      graduationYear: 2027,
    });

    expect(payload).not.toHaveProperty("positions");
    expect(payload).not.toHaveProperty("role");
  });
});
