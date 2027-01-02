import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { JoinPreview } from "./model/contract";
import { JoinPage } from "./pages/join/join-page";

const PREVIEW: JoinPreview = {
  expiresAt: "2027-03-20T12:00:00+09:00",
  generation: 43,
  name: "김지호",
  major: "국어국문학과",
  studentId: null,
  maskedPhoneNumber: "010-****-0000",
};

const serve = (preview: JoinPreview | null, statuses: number[] = [201]) => {
  const sent: unknown[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/preview")) {
        return new Response(JSON.stringify(preview), {
          status: preview ? 200 : 404,
        });
      }
      sent.push(JSON.parse(String(init.body)));
      return new Response("{}", { status: statuses.shift() });
    }),
  );
  render(<JoinPage token="토큰" />);
  return sent;
};

const heading = (name: string | RegExp) =>
  screen.findByRole("heading", { level: 1, name });
const press = () =>
  userEvent.click(screen.getByRole("button", { name: "가입하기" }));
const fill = async () => {
  await userEvent.type(screen.getByLabelText("학번"), "2027000001");
  await userEvent.type(screen.getByLabelText("이메일"), "jiho@example.com");
  await userEvent.type(screen.getByLabelText("비밀번호"), "password123");
  await userEvent.click(screen.getByLabelText(/수집과 이용/));
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("가입 화면", () => {
  it("지원서에서 가져오지 못한 것만 묻고, 게시 동의는 고르지 않으면 거절로 보낸다", async () => {
    const sent = serve(PREVIEW);
    await heading("김지호님, 환영해요");
    expect(screen.queryByLabelText("이름")).toBeNull();
    expect(screen.queryByLabelText("연락처")).toBeNull();

    await fill();
    await press();
    await heading("지호의 부원이 됐어요");
    expect(sent).toEqual([
      {
        token: "토큰",
        email: "jiho@example.com",
        password: "password123",
        publicationConsent: false,
        studentId: "2027000001",
      },
    ]);
  });

  it("빠뜨리면 보내지 않고 첫 칸으로 간다", async () => {
    const sent = serve(PREVIEW);
    await heading(/환영해요/);
    await press();
    expect(await screen.findAllByText("필수 항목이에요.")).toHaveLength(3);
    expect(screen.getByText("가입하려면 동의해 주세요.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("학번"));
    expect(sent).toEqual([]);
  });

  it("이미 가입한 이메일이면 고쳐서 다시 낼 수 있다", async () => {
    const sent = serve(PREVIEW, [409, 201]);
    await heading(/환영해요/);
    await fill();
    await press();
    expect(await screen.findByText(/이미 가입한 이메일이에요/)).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("이메일"));

    await userEvent.type(screen.getByLabelText("이메일"), ".kr");
    await userEvent.click(screen.getByLabelText(/사진 게시/));
    await press();
    await heading("지호의 부원이 됐어요");
    expect(sent[1]).toMatchObject({
      email: "jiho@example.com.kr",
      publicationConsent: true,
    });
  });

  it("쓸 수 없는 링크면 새 링크를 부탁하라고 알린다", async () => {
    serve(null);
    await heading("쓸 수 없는 링크예요");
  });

  it("입력하는 사이 링크가 끝나면 알린다", async () => {
    serve(PREVIEW, [404]);
    await heading(/환영해요/);
    await fill();
    await press();
    await heading("쓸 수 없는 링크예요");
  });
});
