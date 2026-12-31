import { AxiosError } from "axios";
import { describe, expect, it } from "vitest";
import { extractMessage } from "./extract-message";

const FALLBACK = "저장하지 못했습니다.";
const messageOf = (data: unknown) =>
  extractMessage({ response: { data } }, FALLBACK);

describe("extractMessage", () => {
  it("칸별 이유가 있으면 그것을 보여 준다", () => {
    expect(
      messageOf({
        code: "VALIDATION_FAILED",
        message: "입력값이 올바르지 않습니다.",
        fields: {
          title: "제목은 64자까지 쓸 수 있습니다.",
          "images.0": "Invalid input",
        },
      }),
    ).toBe("제목은 64자까지 쓸 수 있습니다.");
  });

  it("영어 문구는 코드에 맞는 한국어로 바꾸고, 모르는 코드면 감춘다", () => {
    expect(
      messageOf({
        code: "USER_NOT_MANAGEABLE",
        message: "You don't have permission to modify this user",
      }),
    ).toBe("나와 등급이 같거나 높은 회원은 바꿀 수 없습니다.");
    expect(messageOf({ code: "SOMETHING_NEW", message: "Oops" })).toBe(
      FALLBACK,
    );
  });

  it("서버의 한국어 문구는 그대로 쓴다", () => {
    const message = "본인이 작성한 글만 수정할 수 있습니다.";
    expect(messageOf({ code: "FORBIDDEN", message })).toBe(message);
  });

  it("서버에 닿지 못했으면 연결을 확인하라고 알린다", () => {
    expect(
      extractMessage(new AxiosError("Network Error", "ERR_NETWORK"), FALLBACK),
    ).toBe(
      "저장하지 못했습니다. 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.",
    );
  });

  it("응답 본문이 없거나 모양이 달라도 fallback 을 준다", () => {
    for (const data of [undefined, null, "", "<html>502</html>"]) {
      expect(messageOf(data)).toBe(FALLBACK);
    }
    expect(extractMessage(new Error("boom"), FALLBACK)).toBe(FALLBACK);
    expect(extractMessage(undefined, FALLBACK)).toBe(FALLBACK);
  });
});
