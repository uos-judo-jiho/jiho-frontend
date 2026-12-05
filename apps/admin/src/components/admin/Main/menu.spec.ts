import { describe, expect, it } from "vitest";

import {
  containsPath,
  findActivePath,
  menuItems,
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
    expect(findActivePath("/news/2026/3", menuItems)).toBe("/news");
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
