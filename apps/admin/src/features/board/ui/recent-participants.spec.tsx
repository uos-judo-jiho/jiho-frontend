import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const useListAdminBoards = vi.fn();
vi.mock("@packages/api", () => ({ v2Admin: { useListAdminBoards } }));

const { RecentParticipants } = await import("./recent-participants");

const training = (id: number, names: string[], tags: string[] = []) => ({
  id,
  dateTime: `2026-12-0${id}`,
  tags,
  participants: names.map((name) => ({ userId: null, name })),
});

beforeEach(() => {
  useListAdminBoards.mockReturnValue({
    data: [
      training(4, ["김영민", "이지호"]),
      training(2, [], ["박신입"]),
      training(1, []),
    ],
  });
});

it("고른 사람은 그대로 두고 없는 사람만 더한다", async () => {
  const onChange = vi.fn();
  render(<RecentParticipants value={["이지호"]} onChange={onChange} />);

  await userEvent.click(screen.getByRole("button", { name: "12월 4일 · 2명" }));

  expect(onChange).toHaveBeenCalledWith(["이지호", "김영민"]);
});

it("참여 인원이 태그에만 있는 옛 훈련일지도 쓰고, 인원이 없는 훈련은 뺀다", () => {
  render(<RecentParticipants value={[]} onChange={vi.fn()} />);

  expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual([
    "12월 4일 · 2명",
    "12월 2일 · 1명",
  ]);
});

it("더할 사람이 없으면 누를 수 없다", () => {
  render(<RecentParticipants value={["박신입"]} onChange={vi.fn()} />);

  expect(screen.getByRole("button", { name: "12월 2일 · 1명" })).toHaveProperty(
    "disabled",
    true,
  );
});

it("불러오지 못하면 아무것도 보이지 않는다", () => {
  useListAdminBoards.mockReturnValue({ data: undefined });
  const { container } = render(
    <RecentParticipants value={[]} onChange={vi.fn()} />,
  );
  expect(container.innerHTML).toBe("");
});
