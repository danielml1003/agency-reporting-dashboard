import { formatDollars, isSameAmount } from "./money";
import { expectedBalanceCents, OPENING_BALANCE_CENTS } from "./ledger";
import type { Week } from "./report-data";

export type LedgerBrand = {
  name: string;
  // From the brand record: the management fee as a share of spend.
  feeRate: number;
  // Oldest first.
  weeks: readonly Week[];
};

// Decision 1 and the report-data spec: after all fixes, every week's balance
// follows from the previous one, and every fee is the brand's rate of spend.
// The first problem found stops the load, naming the brand and week.
export function checkLedger(brands: readonly LedgerBrand[]): void {
  for (const brand of brands) {
    checkBrandLedger(brand);
  }
}

function checkBrandLedger(brand: LedgerBrand): void {
  brand.weeks.reduce((previousBalanceCents, week) => {
    const where = `${brand.name} week ${week.weekNumber}`;
    requireFee(week, brand.feeRate, where);
    requireBalance(week, previousBalanceCents, where);
    return week.balanceCents;
  }, OPENING_BALANCE_CENTS);
}

function requireFee(week: Week, feeRate: number, where: string): void {
  const expectedFeeCents = Math.round(week.spendCents * feeRate);
  if (!isSameAmount(week.feeCents, expectedFeeCents)) {
    throw new Error(
      `${where}: the fee is ${formatDollars(week.feeCents)}, but ${feeRate} of spend ` +
        `${formatDollars(week.spendCents)} is ${formatDollars(expectedFeeCents)}.`,
    );
  }
}

function requireBalance(week: Week, previousBalanceCents: number, where: string): void {
  const expectedCents = expectedBalanceCents(previousBalanceCents, week);
  if (!isSameAmount(week.balanceCents, expectedCents)) {
    throw new Error(
      `${where}: the balance is ${formatDollars(week.balanceCents)}, but the previous balance ` +
        `${formatDollars(previousBalanceCents)} plus top-up minus spend and fee gives ${formatDollars(expectedCents)}.`,
    );
  }
}
