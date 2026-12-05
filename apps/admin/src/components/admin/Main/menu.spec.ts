import { describe, expect, it } from "vitest";

import {
  buildMenuItems,
  containsPath,
  findActivePath,
  menuItems,
  newsYears,
  visibleChildren,
} from "./menu";

const item = (label: string) => menuItems.find((menu) => menu.label === label)!;

describe("findActivePath", () => {
  it("가장 길게 일치하는 메뉴만 켠다", () => {
    expect(findActivePath("/ads/stats", menuItems)).toBe("/ads/stats");
    expect(findActivePath("/ads", menuItems)).toBe("/ads");
    expect(findActivePath("/videos/fullpage/3", menuItems)).toBe(
      "/videos/fullpage",
    );
  });

  it("메뉴에 없는 상세 화면은 가장 가까운 목록을 켠다", () => {
    expect(findActivePath("/training/12", menuItems)).toBe("/training");
    // 지호지 글은 그 해(3단계)가 켜진다
    expect(findActivePath("/news/2026/3", menuItems)).toBe("/news/2026");
  });

  it("홈은 정확히 / 일 때만, 경로 조각이 겹치기만 하면 켜지 않는다", () => {
    expect(findActivePath("/", menuItems)).toBe("/");
    expect(findActivePath("/mypage", menuItems)).toBeNull();
    expect(findActivePath("/adsx", menuItems)).toBeNull();
  });
});

describe("containsPath", () => {
  it("자식이 켜져 있으면 부모 그룹도 켜진 것으로 본다", () => {
    expect(containsPath(item("제휴 광고"), "/ads/stats")).toBe(true);
    expect(containsPath(item("지호지"), "/ads/stats")).toBe(false);
  });
});

describe("visibleChildren", () => {
  it("자식에 규칙이 없으면 부모 규칙을 따른다", () => {
    expect(
      visibleChildren(item("제휴 광고"), "root").map((c) => c.path),
    ).toEqual(["/ads", "/ads/stats"]);
    expect(visibleChildren(item("제휴 광고"), "staff")).toEqual([]);
  });
});

describe("메뉴 구성", () => {
  const allPaths = (
    items: { path: string; children?: unknown[] }[],
  ): string[] =>
    items.flatMap((item) => [
      item.path,
      ...allPaths(
        (item.children ?? []) as { path: string; children?: unknown[] }[],
      ),
    ]);

  it("작성 화면은 사이드바에 없다 — 목록 화면의 버튼으로 들어간다", () => {
    expect(
      allPaths(menuItems).filter((path) => path.endsWith("/write")),
    ).toEqual([]);
  });

  it("지호지 연도는 2022년부터 내년까지, 최근 해가 위로", () => {
    expect(newsYears(new Date(2026, 11, 5))).toEqual([
      2022, 2023, 2024, 2025, 2026, 2027,
    ]);

    const news = buildMenuItems(new Date(2026, 11, 5)).find(
      (menu) => menu.label === "지호지",
    )!;
    const byYear = news.children!.find(
      (child) => child.label === "연도별 목록",
    )!;
    expect(byYear.children!.map((child) => child.path)).toEqual([
      "/news/2027",
      "/news/2026",
      "/news/2025",
      "/news/2024",
      "/news/2023",
      "/news/2022",
    ]);
  });

  it("3단계가 켜져 있으면 1단계 그룹도 켜진 것으로 본다", () => {
    expect(containsPath(item("지호지"), "/news/2026")).toBe(true);
  });

  it("광고 등록·수정 화면에서는 상품 관리가 켜진다", () => {
    expect(findActivePath("/ads/new", menuItems)).toBe("/ads");
    expect(findActivePath("/ads/12", menuItems)).toBe("/ads");
  });
});
