import { describe, expect, it } from "vitest";
import { attentionHref } from "./attention-href";

describe("An item opens its brand", () => {
  it("Peak's item on Since start opens Peak's detail on Since start", () => {
    expect(attentionHref("peak", "since-start")).toBe("/admin/brands/peak?period=since-start");
  });

  it("the data item, about all brands, opens the data-issues page", () => {
    expect(attentionHref(null, "since-start")).toBe("/admin/data-issues");
  });
});
