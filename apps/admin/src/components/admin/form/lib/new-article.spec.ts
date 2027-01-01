import { describe, expect, it } from "vitest";

import { EMPTY_ARTICLE_VALUES } from "./article-schema";
import { TRAINING_TITLE, newArticleValues } from "./new-article";

describe("newArticleValues", () => {
  it("훈련일지는 제목과 오늘 날짜를 채운다 (자정이 지난 새벽도 그날이다)", () => {
    expect(
      newArticleValues("training", "34기 홍길동", new Date(2027, 0, 2, 0, 30)),
    ).toEqual({
      ...EMPTY_ARTICLE_VALUES,
      author: "34기 홍길동",
      title: TRAINING_TITLE,
      dateTime: "2027-01-02",
    });
  });

  it("지호지와 공지는 작성자만 채운다", () => {
    for (const type of ["news", "notice"] as const) {
      expect(newArticleValues(type, "34기 홍길동")).toEqual({
        ...EMPTY_ARTICLE_VALUES,
        author: "34기 홍길동",
      });
    }
  });
});
