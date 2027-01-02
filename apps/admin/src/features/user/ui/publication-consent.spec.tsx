import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  consent: null as boolean | null,
  mutate: vi.fn(),
  confirm: vi.fn(),
}));

vi.mock("@tanstack/react-query", () => ({ useQueryClient: vi.fn() }));
vi.mock("@/components/common/Modals", () => ({
  openConfirmDialog: state.confirm,
}));
vi.mock("@packages/api", () => ({
  v2Admin: {
    useGetMyProfileSuspense: () => ({ data: state.consent }),
    useUpdateMyPublicationConsent: () => ({ mutate: state.mutate }),
  },
}));

const { PublicationConsent } = await import("./publication-consent");

beforeEach(() => {
  state.mutate.mockReset();
  state.confirm.mockResolvedValue(true);
});

it.each([
  [null, "이름 숨기기", false],
  [true, "이름 숨기기", false],
  [false, "이름 게시하기", true],
])("동의가 %s 이면 '%s' 를 보인다", async (consent, label, next) => {
  state.consent = consent;
  render(<PublicationConsent />);
  await userEvent.click(screen.getByRole("button", { name: label }));
  expect(state.mutate).toHaveBeenCalledWith({ data: { consent: next } });
});

it("확인 창에서 취소하면 바꾸지 않는다", async () => {
  state.consent = true;
  state.confirm.mockResolvedValue(false);
  render(<PublicationConsent />);
  await userEvent.click(screen.getByRole("button"));
  expect(state.mutate).not.toHaveBeenCalled();
});
