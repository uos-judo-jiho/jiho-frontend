import { afterEach, describe, expect, it, vi } from "vitest";

import { clearDraft, draftKey, readDraft, writeDraft } from "./article-draft";
import { EMPTY_ARTICLE_VALUES } from "./article-schema";
import { newArticleValues } from "./new-article";

const KEY = draftKey(1, "training");
const DAY = 24 * 60 * 60 * 1000;
const values = { ...EMPTY_ARTICLE_VALUES, title: "수요일 훈련" };

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("article draft", () => {
  it("쓰던 글을 그대로 되살린다", () => {
    writeDraft(KEY, values, 1000);
    expect(readDraft(KEY, 2000)).toEqual({ savedAt: 1000, values });
  });

  it("계정과 게시판이 다르면 보이지 않는다", () => {
    writeDraft(KEY, values);
    expect(readDraft(draftKey(2, "training"))).toBeUndefined();
    expect(readDraft(draftKey(1, "notice"))).toBeUndefined();
  });

  it("내용을 모두 지우면 저장한 글도 지운다", () => {
    writeDraft(KEY, values);
    writeDraft(KEY, { ...values, title: " ", author: "34기 홍길동" });
    expect(localStorage.length).toBe(0);
  });

  it("미리 채워 준 제목만 있으면 저장하지 않는다", () => {
    writeDraft(KEY, newArticleValues("training", "34기 홍길동"));
    expect(localStorage.length).toBe(0);
  });

  it("일주일이 지났거나 모양이 다르면 버린다", () => {
    writeDraft(KEY, values, 0);
    expect(readDraft(KEY, 8 * DAY)).toBeUndefined();
    expect(localStorage.length).toBe(0);

    localStorage.setItem(KEY, "{깨진 값");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(readDraft(KEY)).toBeUndefined();
  });

  it("올리다 만 사진 표시는 되살리지 않는다", () => {
    writeDraft(KEY, {
      ...values,
      description: "앞\n![a.png 올리는 중…]()\n![사진](https://a/b.webp)",
    });
    expect(readDraft(KEY)?.values.description).toBe(
      "앞\n![사진](https://a/b.webp)",
    );
  });

  it("저장소를 쓸 수 없어도 오류를 내지 않는다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(() => writeDraft(KEY, values)).not.toThrow();
    expect(() => clearDraft(KEY)).not.toThrow();
  });
});
