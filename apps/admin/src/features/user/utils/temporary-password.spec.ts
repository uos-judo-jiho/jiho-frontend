import { expect, it } from "vitest";

import { createTemporaryPassword } from "./temporary-password";

it("서버 규칙을 지키고, 헷갈리는 글자가 없고, 매번 다르다", () => {
  const passwords = Array.from({ length: 500 }, createTemporaryPassword);
  for (const password of passwords) {
    expect(password).toMatch(/^[a-hjkmnp-z]{4}-[2-9]{4}-[a-hjkmnp-z]{4}$/);
  }
  expect(new Set(passwords).size).toBe(500);
});
