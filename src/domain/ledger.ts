import { isSameAmount } from "./money";
import type { Week } from "./report-data";

// A brand's balance before its first week.
export const OPENING_BALANCE_CENTS = 0;

type LedgerWeek = Pick<Week, "topUpCents" | "spendCents" | "feeCents" | "balanceCents">;

// Decision 1: balance = previous balance + top-up − spend − fee.
export function expectedBalanceCents(previousBalanceCents: number, week: LedgerWeek): number {
  return previousBalanceCents + week.topUpCents - week.spendCents - week.feeCents;
}

// How far the stated balance is below what the ledger gives; 0 within a cent.
export function ledgerGapCents(previousBalanceCents: number, week: LedgerWeek): number {
  const gapCents = expectedBalanceCents(previousBalanceCents, week) - week.balanceCents;
  return isSameAmount(gapCents, 0) ? 0 : gapCents;
}
