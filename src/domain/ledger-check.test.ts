import { describe, expect, it } from "vitest";
import { checkLedger, type LedgerBrand } from "./ledger-check";
import type { Week } from "./report-data";

const FEE_RATE = 0.15;

function week(weekNumber: number, money: Pick<Week, "topUpCents" | "spendCents" | "balanceCents">): Week {
  return {
    year: 2026,
    weekNumber,
    startDate: "2026-11-09",
    endDate: "2026-11-15",
    daysCovered: 7,
    impressions: 0,
    linkClicks: 0,
    metaPurchases: 0,
    orders: 0,
    newCustomers: 0,
    revenueCents: 0,
    feeCents: Math.round(money.spendCents * FEE_RATE),
    notTracked: false,
    agencyCostsCents: 0,
    internalComment: null,
    ...money,
  };
}

// Week 46 closes at $39,780.74; week 47 is the rebuilt week from the spec.
const WEEK_46 = week(46, { topUpCents: 3_978_074, spendCents: 0, balanceCents: 3_978_074 });
const WEEK_47 = week(47, { topUpCents: 0, spendCents: 611_714, balanceCents: 3_274_603 });

function brand(weeks: Week[]): LedgerBrand {
  return { name: "Nordwell", feeRate: FEE_RATE, weeks };
}

describe("checkLedger", () => {
  it("Ledger holds after the week 47 fix", () => {
    expect(WEEK_47.feeCents).toBe(91_757);
    expect(() => checkLedger([brand([WEEK_46, WEEK_47])])).not.toThrow();
  });

  it("A broken ledger stops the load, naming the brand and week", () => {
    const broken = { ...WEEK_47, balanceCents: WEEK_47.balanceCents + 100 };
    expect(() => checkLedger([brand([WEEK_46, broken])])).toThrow("Nordwell week 47: the balance is $32,747.03");
  });

  it("a fee that isn't the brand's rate of spend stops the load", () => {
    const wrongFee = { ...WEEK_47, feeCents: 77_930, balanceCents: 3_978_074 - 611_714 - 77_930 };
    expect(() => checkLedger([brand([WEEK_46, wrongFee])])).toThrow("Nordwell week 47: the fee is $779.30");
  });

  it("allows a one-cent difference from rounding", () => {
    const offByOne = { ...WEEK_47, balanceCents: WEEK_47.balanceCents - 1 };
    expect(() => checkLedger([brand([WEEK_46, offByOne])])).not.toThrow();
  });
});
