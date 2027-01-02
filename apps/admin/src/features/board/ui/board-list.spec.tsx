import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, ...props }: { to: string }) => <a href={to} {...props} />,
}));

const { BoardList } = await import("./board-list");

const board = {
  id: 7,
  type: "training" as const,
  title: "훈련일지",
  dateTime: "2026-12-04",
  author: "34기 김하나",
  tags: ["김하나", "이두리"],
  participants: [],
  thumbnail: null,
  imageCount: 0,
  excerpt: "업어치기를 했다",
  reactionCount: 0,
};

it("줄 전체가 글로 가는 링크이고, 없는 정보는 적지 않는다", () => {
  render(<BoardList boards={[board]} toHref={(id) => `/training/${id}`} />);

  const link = screen.getByRole("link");
  expect(link.getAttribute("href")).toBe("/training/7");
  expect(link.textContent).toBe(
    "훈련일지업어치기를 했다2026년 12월 4일 · 34기 김하나 · 2명 참여",
  );
});

it("태그를 참여 인원으로 세는 것은 훈련일지뿐이다", () => {
  render(
    <BoardList
      boards={[{ ...board, type: "news", imageCount: 3, reactionCount: 2 }]}
      toHref={String}
    />,
  );

  expect(screen.getByRole("link").textContent).toContain(
    "34기 김하나 · 사진 3장· 좋아요2",
  );
  expect(screen.queryByText(/참여/)).toBeNull();
});
