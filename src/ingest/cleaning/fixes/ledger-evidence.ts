import { ledgerGapCents, OPENING_BALANCE_CENTS } from "@/domain/ledger";
import { weekKey, type SourceBrand, type SourceWeek } from "../source-data";

// The sheet's balance for the week before `week`; the opening balance for the first week.
export function previousBalanceCents(brand: SourceBrand, week: SourceWeek): number {
  const index = brand.weeks.findIndex((candidate) => weekKey(candidate) === weekKey(week));
  if (index === -1) {
    throw new Error(`${brand.brand.name} has no week ${week.weekNumber} to find the previous balance of.`);
  }
  return index === 0 ? OPENING_BALANCE_CENTS : brand.weeks[index - 1].balanceCents;
}

// How far the sheet's balance for `week` is from the ledger, given its figures.
export function balanceGapCents(brand: SourceBrand, week: SourceWeek): number {
  return ledgerGapCents(previousBalanceCents(brand, week), week);
}
