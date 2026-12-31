import { describe, expect, it } from "vitest";
import { rollup, visibleCount } from "./status";

describe("rollup", () => {
  it("picks the most urgent indicator and counts only it", () => {
    expect(rollup([{ failed: 3, needs_input: 1 }, { needs_input: 1, running: 5 }])).toEqual({
      indicator: "needs_input",
      count: 2,
    });
  });

  it("is empty when everything is done", () => {
    expect(rollup([{ done: 4 }, {}])).toBeNull();
  });

  it("shows counts from two and caps them", () => {
    expect([1, 2, 99, 100].map(visibleCount)).toEqual([null, "2", "99", "99+"]);
  });
});
