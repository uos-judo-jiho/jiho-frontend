import { describe, expect, it } from "vitest";

import { niceTicks } from "./chart-scale";
import { formatWonShort } from "./format-won";

describe("niceTicks", () => {
  it("0 을 포함하고 모든 값을 덮는다", () => {
    expect(niceTicks([300_000, 50_000, 250_000])).toEqual([
      0, 100_000, 200_000, 300_000,
    ]);
    const ticks = niceTicks([120_000, -350_000]);
    expect(ticks).toContain(0);
    expect(ticks[0]).toBeLessThanOrEqual(-350_000);
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(120_000);
  });

  it("값이 모두 0 이어도 축이 생긴다", () => {
    expect(niceTicks([0, 0])).toEqual([0, 1]);
    expect(niceTicks([])).toEqual([0, 1]);
  });
});

describe("formatWonShort", () => {
  it("만·억 단위로 줄인다", () => {
    expect(formatWonShort(0)).toBe("0");
    expect(formatWonShort(5000)).toBe("5,000");
    expect(formatWonShort(-250_000)).toBe("-25만");
    expect(formatWonShort(120_000_000)).toBe("1.2억");
  });
});
