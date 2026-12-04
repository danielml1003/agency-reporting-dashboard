import { describe, expect, it } from "vitest";
import { readSessionSecret } from "./session";

describe("readSessionSecret", () => {
  it("refuses a missing or short secret", () => {
    expect(() => readSessionSecret({})).toThrow(/SESSION_SECRET/);
    expect(() => readSessionSecret({ SESSION_SECRET: "too-short" })).toThrow(/at least 32/);
  });

  it("accepts a secret of 32 characters or more", () => {
    const secret = "x".repeat(32);
    expect(readSessionSecret({ SESSION_SECRET: secret })).toBe(secret);
  });
});
