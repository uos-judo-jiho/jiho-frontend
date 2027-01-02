import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, expect, it, vi } from "vitest";

const mutateAsync = vi.fn();
vi.mock("@packages/api", () => ({
  v2Admin: { useUploadImage: () => ({ mutateAsync }) },
}));
const toastError = vi.fn();
vi.mock("sonner", () => ({ toast: { error: toastError, warning: vi.fn() } }));

const { default: ImageUploader } = await import("./ImageUploader");

const onUploadingChange = vi.fn();
const onValue = vi.fn();

const Harness = ({ initial = [] as string[] }) => {
  const [value, setValue] = useState(initial);
  return (
    <ImageUploader
      value={value}
      onChange={(next) => {
        setValue(next);
        onValue(next);
      }}
      onUploadingChange={onUploadingChange}
    />
  );
};

const file = (name: string) => new File(["x"], name, { type: "image/png" });
const input = () =>
  document.querySelector<HTMLInputElement>('input[type="file"]')!;
const uploaded = (url: string) => ({ data: { url } });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

it("하나가 실패해도 올라간 사진은 남기고 실패를 알린다", async () => {
  mutateAsync
    .mockResolvedValueOnce(uploaded("a"))
    .mockRejectedValueOnce(new Error("x"))
    .mockResolvedValueOnce(uploaded("c"));
  render(<Harness />);

  await userEvent.upload(input(), [file("1"), file("2"), file("3")]);

  await waitFor(() => expect(onValue).toHaveBeenCalledWith(["a", "c"]));
  expect(toastError).toHaveBeenCalledOnce();
  expect(onUploadingChange.mock.calls).toEqual([[true], [false]]);
});

it("올리는 동안 지운 사진이 되살아나지 않는다", async () => {
  let finish = (_: unknown) => {};
  mutateAsync.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  render(<Harness initial={["old1", "old2"]} />);

  await userEvent.upload(input(), file("1"));
  await userEvent.click(
    screen.getByRole("button", { name: "1번째 사진 삭제" }),
  );
  finish(uploaded("new"));

  await waitFor(() =>
    expect(onValue).toHaveBeenLastCalledWith(["old2", "new"]),
  );
});
