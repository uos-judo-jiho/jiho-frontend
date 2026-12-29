import { describe, expect, it } from "vitest";

import { seoHead } from "./head";

/** meta 배열에서 `name`/`property` 로 content 를 꺼낸다. */
const contentOf = (
  meta: Array<Record<string, string>>,
  key: "name" | "property",
  value: string,
) => meta.find((entry) => entry[key] === value)?.content;

describe("seoHead", () => {
  it("제목에 사이트 이름을 앞에 붙인다", () => {
    const { meta } = seoHead({ title: "공지사항" });

    expect(meta[0].title).toBe("서울시립대학교 유도부 지호 | 공지사항");
    expect(contentOf(meta, "property", "og:title")).toBe(
      "서울시립대학교 유도부 지호 | 공지사항",
    );
  });

  it("pathname 으로 canonical 을 만들고 링크에도 같은 값을 쓴다", () => {
    const { meta, links } = seoHead({
      title: "지호지",
      pathname: "/news/2026",
    });

    expect(links).toEqual([
      { rel: "canonical", href: "https://uosjudo.com/news/2026" },
    ]);
    expect(contentOf(meta, "property", "og:url")).toBe(
      "https://uosjudo.com/news/2026",
    );
  });

  it("pathname 이 없으면 도메인 루트를 canonical 로 쓴다", () => {
    const { links } = seoHead({ title: "홈" });

    expect(links[0].href).toBe("https://uosjudo.com");
  });

  it("기본값은 website 이고 설명은 사이트 이름으로 채운다", () => {
    const { meta } = seoHead({ title: "홈" });

    expect(contentOf(meta, "property", "og:type")).toBe("website");
    expect(contentOf(meta, "name", "description")).toBe(
      "서울시립대학교 유도부 지호",
    );
  });

  /**
   * 글 전용 메타는 `articleType: "article"` 일 때만 나가야 한다 — 목록·정적
   * 페이지에 `article:published_time` 이 붙으면 크롤러가 글로 오인한다.
   */
  it("article 일 때만 작성·수정 시각과 글쓴이를 싣는다", () => {
    const article = seoHead({
      title: "글",
      articleType: "article",
      datePublished: "2026-12-01",
      dateModified: "2026-12-02",
      author: "홍길동",
    });

    expect(contentOf(article.meta, "property", "article:published_time")).toBe(
      "2026-12-01",
    );
    expect(contentOf(article.meta, "property", "article:modified_time")).toBe(
      "2026-12-02",
    );
    expect(contentOf(article.meta, "property", "article:author")).toBe(
      "홍길동",
    );

    const page = seoHead({
      title: "목록",
      datePublished: "2026-12-01",
      author: "홍길동",
    });

    expect(
      contentOf(page.meta, "property", "article:published_time"),
    ).toBeUndefined();
    expect(contentOf(page.meta, "property", "article:author")).toBeUndefined();
  });

  it("structuredData 가 있을 때만 ld+json 스크립트를 낸다", () => {
    expect(seoHead({ title: "홈" }).scripts).toEqual([]);

    const { scripts } = seoHead({
      title: "홈",
      structuredData: { "@type": "SportsOrganization" },
    });

    expect(scripts).toEqual([
      {
        type: "application/ld+json",
        children: '{"@type":"SportsOrganization"}',
      },
    ]);
  });
});
