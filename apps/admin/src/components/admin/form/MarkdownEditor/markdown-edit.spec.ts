import { describe, expect, it } from "vitest";

import {
  continueBlock,
  insertLines,
  insertLink,
  keepSelection,
  type TextState,
  toggleBlock,
  toggleBold,
} from "./markdown-edit";

/** `|` 는 커서, `[` `]` 대신 `«` `»` 는 고른 범위 */
const parse = (marked: string): TextState => {
  if (marked.includes("|")) {
    const at = marked.indexOf("|");
    return { text: marked.replace("|", ""), start: at, end: at };
  }
  const start = marked.indexOf("«");
  const end = marked.indexOf("»") - 1;
  return { text: marked.replace(/[«»]/g, ""), start, end };
};

const show = ({ text, start, end }: TextState) =>
  start === end
    ? `${text.slice(0, start)}|${text.slice(start)}`
    : `${text.slice(0, start)}«${text.slice(start, end)}»${text.slice(end)}`;

describe("toggleBlock", () => {
  it.each([
    ["빈 본문", "|", "- |"],
    ["줄 가운데", "앞줄\n낙법 연|습\n뒷줄", "앞줄\n- 낙법 연|습\n뒷줄"],
    ["다시 누르면 지운다", "- 낙|법", "낙|법"],
    [
      "기호 안에 커서가 있어도 줄을 넘지 않는다",
      "앞줄\n-| 낙법",
      "앞줄\n|낙법",
    ],
    ["다른 모양을 바꾼다", "## 낙|법", "- 낙|법"],
    [
      "고른 줄 전체, 빈 줄은 뺀다",
      "«낙법\n\n업어치기»",
      "«- 낙법\n\n- 업어치기»",
    ],
    [
      "일부만 목록이면 모두 목록으로",
      "«- 낙법\n업어치기»",
      "«- 낙법\n- 업어치기»",
    ],
  ])("목록: %s", (_name, before, after) => {
    expect(show(toggleBlock(parse(before), "bullet"))).toBe(after);
  });

  it("번호는 고른 순서대로 매긴다", () => {
    expect(show(toggleBlock(parse("«가\n\n나»"), "number"))).toBe(
      "«1. 가\n\n2. 나»",
    );
  });

  it("제목과 인용", () => {
    expect(show(toggleBlock(parse("오늘|"), "heading"))).toBe("## 오늘|");
    expect(show(toggleBlock(parse("오늘|"), "quote"))).toBe("> 오늘|");
  });
});

describe("toggleBold", () => {
  it.each([
    ["고른 글자", "오늘 «낙법» 연습", "오늘 **«낙법»** 연습"],
    ["커서가 놓인 낱말", "오늘 낙|법 연습", "오늘 **낙법**| 연습"],
    ["고른 범위 끝의 빈칸은 뺀다", "오늘« 낙법 »연습", "오늘 **«낙법»** 연습"],
    ["다시 누르면 푼다", "오늘 **«낙법»** 연습", "오늘 «낙법» 연습"],
    ["낱말에 커서만 두고 풀기", "오늘 **낙법**| 연습", "오늘 낙법| 연습"],
    ["빈 곳에는 고쳐 쓸 글자를 넣는다", "|", "**«굵은 글씨»**"],
  ])("%s", (_name, before, after) => {
    expect(show(toggleBold(parse(before)))).toBe(after);
  });
});

describe("insertLink", () => {
  it.each([
    ["|", "[«링크 이름»](https://)"],
    ["«대회 안내»", "[대회 안내](«https://»)"],
    ["«https://uosjudo.com»", "[«링크 이름»](https://uosjudo.com)"],
  ])("%s", (before, after) => {
    expect(show(insertLink(parse(before)))).toBe(after);
  });
});

it("insertLines 는 쓰던 줄을 끊지 않고 다음 줄에 넣는다", () => {
  expect(show(insertLines(parse("낙법|"), "사진"))).toBe("낙법\n사진\n|");
  expect(show(insertLines(parse("낙법\n|끝"), "사진"))).toBe("낙법\n사진\n|끝");
});

describe("continueBlock", () => {
  /** 커서 자리에 줄바꿈을 넣은 뒤의 결과 */
  const enter = (marked: string) => {
    const { text, start } = parse(marked);
    const next = `${text.slice(0, start)}\n${text.slice(start)}`;
    const result = continueBlock(text, next, start + 1);
    return result && show(result);
  };

  it.each([
    ["- 낙법|", "- 낙법\n- |"],
    ["1. 낙법\n2. 업어|치기", "1. 낙법\n2. 업어\n3. |치기"],
    ["> 인용|", "> 인용\n> |"],
    ["  - 안쪽|", "  - 안쪽\n  - |"],
  ])("이어 쓴다: %s", (before, after) => {
    expect(enter(before)).toBe(after);
  });

  it("빈 항목에서는 목록을 끝내고, 다음 글이 목록에 붙지 않게 한 줄을 띄운다", () => {
    expect(enter("- 낙법\n- |")).toBe("- 낙법\n\n|");
  });

  it("보통 글에서는 아무것도 하지 않는다", () => {
    expect(enter("낙법|")).toBeNull();
    expect(enter("|")).toBeNull();
    expect(enter("-5도였다|")).toBeNull();
  });

  it("줄바꿈 하나를 친 것이 아니면 건드리지 않는다", () => {
    expect(continueBlock("- 가", "- 가나", 4)).toBeNull();
    expect(continueBlock("- 가나\n", "- 가\n", 4)).toBeNull();
    expect(continueBlock("", "- 가\n", 4)).toBeNull();
  });
});

describe("keepSelection", () => {
  const swap = (marked: string) =>
    show(
      keepSelection(
        parse(marked),
        parse(marked).text.replace("자리", "긴사진주소"),
      ),
    );

  it("앞이 바뀌면 그만큼 밀고, 뒤가 바뀌면 그대로 둔다", () => {
    expect(swap("자리 뒤에 쓰|는 중")).toBe("긴사진주소 뒤에 쓰|는 중");
    expect(swap("쓰|는 중 자리")).toBe("쓰|는 중 긴사진주소");
  });
});
