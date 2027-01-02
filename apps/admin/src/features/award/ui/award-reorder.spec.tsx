import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

const mutate = vi.fn();
vi.mock("../api", () => ({
  useReorderAwards: () => ({ mutate, isPending: false }),
}));
/** 놓은 결과만 전한다. 실제 끌기는 브라우저의 위치 계산이 필요하다 */
let drop: (event: unknown) => void = () => {};
vi.mock("@dnd-kit/core", async (original) => ({
  ...(await original<typeof import("@dnd-kit/core")>()),
  DndContext: ({ children, onDragEnd }: never) => {
    drop = onDragEnd;
    return children;
  },
}));

const { AwardReorder } = await import("./award-reorder");
const { act } = await import("@testing-library/react");

const award = (id: number) => ({
  id,
  title: `대회 ${id}`,
  gold: 0,
  silver: 0,
  bronze: 0,
  menGroup: 0,
  womenGroup: 0,
  group: 0,
  seq: id,
});

it("바꾼 순서를 서버에 저장한다", () => {
  const onDone = vi.fn();
  render(<AwardReorder awards={[1, 2, 3].map(award)} onDone={onDone} />);
  const save = screen.getByRole("button", { name: "순서 저장" });
  expect(save).toHaveProperty("disabled", true);

  act(() => drop({ active: { id: 3 }, over: { id: 1 } }));
  fireEvent.click(save);

  expect(mutate).toHaveBeenCalledWith(
    {
      data: {
        items: [
          { id: 3, seq: 1 },
          { id: 1, seq: 2 },
          { id: 2, seq: 3 },
        ],
      },
    },
    { onSuccess: onDone },
  );
});
