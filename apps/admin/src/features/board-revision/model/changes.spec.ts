import { describe, expect, it } from "vitest";

import {
  type BoardContent,
  describeContentChanges,
  imagesOnlyIn,
} from "./changes";

const image = (name: string) => ({
  originSrc: `${name}.webp`,
  smallSrc: null,
  blurDataUrl: null,
});
const content: BoardContent = {
  title: "3일차",
  author: "36기 이부원",
  type: "training",
  dateTime: "2026-12-28",
  description: "가".repeat(1200),
  tags: ["이부원", "박신입"],
  images: [image("a"), image("b")],
  participants: [],
};

describe("describeContentChanges", () => {
  it("바뀐 것만, 비운 것은 '없음'으로 적는다", () => {
    expect(
      describeContentChanges(content, {
        ...content,
        title: "4일차",
        tags: [],
        description: "-",
        images: [image("b")],
      }),
    ).toEqual([
      { label: "제목", before: "3일차", after: "4일차" },
      { label: "참여 인원", before: "이부원, 박신입", after: "없음" },
      { label: "본문", before: "1,200자", after: "1자" },
      { label: "사진", before: "2장", after: "1장" },
    ]);
  });

  it("글자 수나 장수가 같아도 내용이 다르면 바뀐 것이다", () => {
    const after = {
      ...content,
      description: "나".repeat(1200),
      images: [image("a"), image("c")],
    };
    expect(
      describeContentChanges(content, after).map(({ label }) => label),
    ).toEqual(["본문", "사진"]);
    expect(imagesOnlyIn(content, after)).toEqual([image("b")]);
  });

  it("같으면 비어 있다", () => {
    expect(describeContentChanges(content, { ...content })).toEqual([]);
  });
});
