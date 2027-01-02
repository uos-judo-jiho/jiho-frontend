import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CHANGED_FORM, MOCK_FORM } from "../dev/mock-form";
import { App } from "./app";
import type { Application, RecruitmentForm } from "./model/contract";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status });

/** 서버 흉내. 받은 지원서를 `sent` 에 모은다 */
const serve = (
  forms: RecruitmentForm[],
  onSubmit: () => Response = () => json(201, {}),
) => {
  const sent: Application[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        sent.push(JSON.parse(String(init.body)));
        return onSubmit();
      }
      return json(200, forms.length > 1 ? forms.shift() : forms[0]);
    }),
  );
  return sent;
};

const press = (name: string | RegExp) =>
  userEvent.click(screen.getByRole("button", { name }));
const heading = (name: string | RegExp) =>
  screen.findByRole("heading", { level: 1, name });

const fillBasic = async () => {
  await userEvent.type(screen.getByLabelText("이름"), "김지호");
  await userEvent.type(screen.getByLabelText("학번"), "2027920001");
  await userEvent.type(screen.getByLabelText("연락처"), "01000000000");
};

const goToReview = async () => {
  await userEvent.click(
    await screen.findByRole("button", { name: "지원서 쓰기" }),
  );
  await heading("기본 정보");
  await fillBasic();
  await press("다음");
  await heading("유도 경험");
  await press("다음");
  await heading("하고 싶은 말");
  await userEvent.type(screen.getByLabelText(/지원한 이유/), "배우고 싶어서");
  await press("다음");
  await heading(/제출할까요/);
};

const consentAndSubmit = async () => {
  await userEvent.click(screen.getByLabelText("동의합니다"));
  await press("제출하기");
};

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("지원 기간", () => {
  it("받는 폼이 없으면 알리고 홈페이지로 안내한다", async () => {
    serve([{ status: "closed", next: null }]);
    render(<App />);
    await heading(/지원 기간이\s*아닙니다/);
    expect(
      screen.getByRole("link", { name: "지호 홈페이지 둘러보기" }),
    ).toHaveProperty("href", "https://uosjudo.com/");
  });

  it("다음 모집이 정해져 있으면 한국 날짜로 보여 준다", async () => {
    serve([
      {
        status: "closed",
        next: { name: "2027년 1학기", opensAt: "2027-03-01T15:00:00Z" },
      },
    ]);
    render(<App />);
    expect(await screen.findByText("3월 2일 (화)")).toBeTruthy();
  });
});

describe("지원서", () => {
  it("끝까지 쓰면 한 번 제출되고, 번호에는 하이픈이 없다", async () => {
    const sent = serve([MOCK_FORM]);
    render(<App />);
    await goToReview();
    expect(screen.getByText("010-0000-0000")).toBeTruthy();
    expect(screen.getAllByText("답하지 않음")).toHaveLength(2);

    await consentAndSubmit();
    await heading(/받았습니다/);

    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ formId: 3, formVersion: 7, consent: true });
    expect(Object.values(sent[0].answers)).toContain("01000000000");
  });

  it("틀린 답이 있으면 넘어가지 않고 그 칸으로 간다", async () => {
    serve([MOCK_FORM]);
    render(<App />);
    await press(
      (await screen.findByRole("button", { name: "지원서 쓰기" })).textContent!,
    );
    await heading("기본 정보");
    await userEvent.type(screen.getByLabelText("이름"), "김지호");
    await press("다음");

    expect(screen.getAllByText("필수 항목입니다.")).toHaveLength(2);
    expect(document.activeElement).toBe(screen.getByLabelText("학번"));
  });

  it("시작하기 전에 질문과 글자 수를 펼쳐 볼 수 있다", async () => {
    serve([MOCK_FORM]);
    render(<App />);
    await userEvent.click(await screen.findByText("질문 미리보기"));
    const items = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toContain("학번숫자 10자 이내");
    expect(items).toContain("궁금한 점선택200자 이내");
  });

  it("학번이 없는 신입생은 입학 연도 두 자리로 넘어간다", async () => {
    serve([MOCK_FORM]);
    render(<App />);
    await userEvent.click(
      await screen.findByRole("button", { name: "지원서 쓰기" }),
    );
    await heading("기본 정보");
    await fillBasic();
    const studentId = screen.getByLabelText("학번");
    await userEvent.clear(studentId);
    await userEvent.type(studentId, "2027");
    await press("다음");
    expect(screen.getByText(/입학 연도 2자리를 입력/)).toBeTruthy();
    await userEvent.type(studentId, "{Backspace}{Backspace}");
    await press("다음");
    await heading("유도 경험");
  });

  it("동의하지 않으면 제출하지 않는다", async () => {
    const sent = serve([MOCK_FORM]);
    render(<App />);
    await goToReview();
    await press("제출하기");
    expect(screen.getByText("제출하려면 동의해 주세요.")).toBeTruthy();
    expect(sent).toHaveLength(0);
  });

  it("고치고 나면 확인 화면으로 바로 돌아온다", async () => {
    serve([MOCK_FORM]);
    render(<App />);
    await goToReview();
    await press("기본 정보 고치기");
    await heading("기본 정보");
    await userEvent.type(screen.getByLabelText("이름"), "님");
    await press("고치기 완료");
    await heading(/제출할까요/);
    expect(screen.getByText("김지호님")).toBeTruthy();
  });

  it("답이 브라우저 방문 기록에 남지 않는다", async () => {
    serve([MOCK_FORM]);
    render(<App />);
    await goToReview();
    expect(JSON.stringify(window.history.state)).toContain("apply");
    expect(JSON.stringify(window.history.state)).not.toMatch(
      /김지호|2027920001|01000000000/,
    );
  });
});

describe("제출하지 못했을 때", () => {
  it("서버가 거절한 답이 있는 단계로 가서 이유를 보여 준다", async () => {
    const [{ id }] = MOCK_FORM.groups[0].questions;
    serve([MOCK_FORM], () => json(400, { fields: { [id]: "거절한 이유" } }));
    render(<App />);
    await goToReview();
    await consentAndSubmit();
    await heading("기본 정보");
    expect(screen.getByText("거절한 이유")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("이름"));
  });

  it("질문이 바뀌었으면 새로 받고, 쓴 답은 남긴다", async () => {
    serve([MOCK_FORM, CHANGED_FORM], () => json(409, {}));
    render(<App />);
    await goToReview();
    await consentAndSubmit();
    expect(await screen.findByText(/질문을 바꿨습니다/)).toBeTruthy();
    await press("지원서 쓰기");
    await heading("기본 정보");
    expect(screen.getByLabelText("이름")).toHaveProperty("value", "김지호");
    await press("다음");
    await heading("유도 경험");
    expect(screen.getByLabelText(/새로 생긴 질문/)).toBeTruthy();
  });

  it("서버 오류면 쓴 내용을 둔 채 다시 누르게 하고, 같은 지원서로 보낸다", async () => {
    let count = 0;
    const sent = serve([MOCK_FORM], () =>
      json((count += 1) === 1 ? 500 : 201, {}),
    );
    render(<App />);
    await goToReview();
    await consentAndSubmit();
    expect(await screen.findByText(/제출하지 못했습니다/)).toBeTruthy();
    await press("제출하기");
    await heading(/받았습니다/);
    await waitFor(() => expect(sent).toHaveLength(2));
    expect(sent[0].applicationId).toBe(sent[1].applicationId);
  });

  it("그사이 모집이 끝났으면 기간이 아니라고 알린다", async () => {
    serve([MOCK_FORM, { status: "closed", next: null }], () => json(403, {}));
    render(<App />);
    await goToReview();
    await consentAndSubmit();
    await heading(/지원 기간이\s*아닙니다/);
  });
});
