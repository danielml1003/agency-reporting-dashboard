import { costPerNewCustomerCents } from "./metrics";
import type { Measures } from "./report-data";

const IMPRESSIONS_PER_THOUSAND = 1000;

// CLAUDE.md: every ratio is computed here from raw totals; the sheet's ratio
// columns never give a figure. Money ratios are in cents, unrounded; round
// only for display. Null where the divisor is zero.
export type Ratios = {
  // Spend per 1,000 impressions.
  cpmCents: number | null;
  // Link clicks per impression, as a fraction.
  ctr: number | null;
  // Spend per order, all orders.
  cpaCents: number | null;
  costPerNewCustomerCents: number | null;
  // Revenue per order.
  aovCents: number | null;
};

type RatioTotals = Pick<Measures, "spendCents" | "impressions" | "linkClicks" | "orders" | "newCustomers" | "revenueCents">;

export function ratiosOf(totals: RatioTotals): Ratios {
  return {
    cpmCents: divide(totals.spendCents * IMPRESSIONS_PER_THOUSAND, totals.impressions),
    ctr: divide(totals.linkClicks, totals.impressions),
    cpaCents: divide(totals.spendCents, totals.orders),
    costPerNewCustomerCents: costPerNewCustomerCents(totals),
    aovCents: divide(totals.revenueCents, totals.orders),
  };
}

function divide(numerator: number, denominator: number): number | null {
  return denominator > 0 ? numerator / denominator : null;
}
