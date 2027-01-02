import { expect, it } from "vitest";

import { participantCandidates } from "./participant-candidates";

const user = (name: string | null, graduated = false) => ({ name, graduated });

it("자주 나온 사람을 먼저, 나온 적 없는 재학생을 뒤에 둔다", () => {
  expect(
    participantCandidates(
      [["김하나", "이두리"], ["이두리", "박신입"], ["이두리"]],
      [user("최네오"), user("김하나")],
    ),
  ).toEqual(["이두리", "김하나", "박신입", "최네오"]);
});

it("졸업한 부원은 최근 훈련에 나왔어도 뺀다", () => {
  expect(
    participantCandidates([["정졸업", "김하나"]], [user("정졸업", true)]),
  ).toEqual(["김하나"]);
});

it("졸업한 부원과 이름이 같은 재학생이 있으면 남긴다", () => {
  expect(
    participantCandidates([], [user("김하나", true), user("김하나")]),
  ).toEqual(["김하나"]);
});

it("한 훈련에 같은 이름이 두 번 적혀도 한 번으로 세고, 이름 없는 계정은 뺀다", () => {
  expect(
    participantCandidates(
      [["김하나", "김하나"], ["이두리"], ["이두리"]],
      [user(null)],
    ),
  ).toEqual(["이두리", "김하나"]);
});
