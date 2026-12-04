import { describe, expect, it } from "vitest";

// Task 3.9 only: this test fails on purpose, to show a failing test blocks
// merging and deploys. Its branch is closed and deleted, never merged.
describe("task 3.9 check", () => {
  it("fails on purpose", () => {
    expect(1 + 1).toBe(3);
  });
});
