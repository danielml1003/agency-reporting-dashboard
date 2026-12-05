import { describe, expect, it } from "vitest";
import { topRoundedPath, weekBarColours } from "./week-bar-shape";

describe("week bars", () => {
  it("The partial week is labelled: the week of 30 Nov* gets the lighter, outlined bar", () => {
    expect(weekBarColours({ weekLabel: "30 Nov*" })).toEqual({ fill: "var(--chart-bar-partial)", stroke: "var(--chart-bar)" });
  });

  it("a full week gets the plain bar", () => {
    expect(weekBarColours({ weekLabel: "23 Nov" })).toEqual({ fill: "var(--chart-bar)", stroke: "none" });
  });

  it("rounds only the top corners, and never more than half the width", () => {
    expect(topRoundedPath({ x: 10, y: 20, width: 4, height: 50 })).toBe("M10,70 V22 Q10,20 12,20 H12 Q14,20 14,22 V70 Z");
  });
});
