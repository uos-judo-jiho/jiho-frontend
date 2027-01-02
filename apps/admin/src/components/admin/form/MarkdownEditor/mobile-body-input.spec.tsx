import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MobileBodyInput } from "./mobile-body-input";

const Harness = ({ initial = "" }: { initial?: string }) => {
  const [value, setValue] = useState(initial);
  return (
    <QueryClientProvider client={new QueryClient()}>
      <MobileBodyInput value={value} onChange={setValue} />
      <output>{value}</output>
    </QueryClientProvider>
  );
};

const body = () => screen.getByLabelText<HTMLTextAreaElement>("본문");
const saved = () => document.querySelector("output")?.textContent;
const open = async (initial?: string) => {
  render(<Harness initial={initial} />);
  await userEvent.click(screen.getByRole("button", { name: /크게 쓰기/ }));
};
const tool = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MobileBodyInput", () => {
  it("짧은 칸에 쓴 글을 전체 화면에서 이어 쓰고, 닫아도 남는다", async () => {
    await open("낙법");
    expect(document.activeElement).toBe(body());
    await userEvent.keyboard(" 연습");
    await tool("완료");
    expect(screen.queryByLabelText("본문")).toBeNull();
    expect(saved()).toBe("낙법 연습");
  });

  it("버튼으로 목록을 시작하고 줄을 바꾸면 이어진다", async () => {
    await open();
    await tool("목록");
    await userEvent.keyboard("낙법{Enter}업어치기{Enter}{Enter}끝");
    expect(saved()).toBe("- 낙법\n- 업어치기\n\n끝");
    expect(document.activeElement).toBe(body());
  });

  it("미리보기에서 돌아오면 쓰던 자리에서 이어 쓴다", async () => {
    await open("앞 뒤");
    body().setSelectionRange(1, 1);
    fireEvent.select(body());
    await tool("미리보기");
    await tool("이어 쓰기");
    expect(body().selectionStart).toBe(1);
  });

  it("이름이 같은 사진 두 장을 커서 자리에 넣고, 실패한 사진은 지운다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const post = vi
      .spyOn(axios, "post")
      .mockResolvedValueOnce({ data: { url: "https://cdn/$1.webp" } })
      .mockRejectedValueOnce(new Error("실패"));
    await open("앞\n뒤");
    body().setSelectionRange(1, 1);
    fireEvent.select(body());

    const photo = () => new File(["x"], "image.jpg", { type: "image/jpeg" });
    fireEvent.change(screen.getByLabelText("본문에 넣을 사진"), {
      target: { files: [photo(), photo()] },
    });
    expect(saved()).toBe(
      "앞\n![image.jpg 올리는 중…]()\n![image.jpg 2 올리는 중…]()\n\n뒤",
    );
    await waitFor(() =>
      expect(saved()).toBe("앞\n![Image](https://cdn/$1.webp)\n\n\n뒤"),
    );
    expect(post).toHaveBeenCalledTimes(2);
  });
});
