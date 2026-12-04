const CENTS_PER_DOLLAR = 100;

// Money is rounded to whole cents once, at load, then kept in cents
// (CLAUDE.md, "Types and values").
export function toCents(dollars: number): number {
  return Math.round(dollars * CENTS_PER_DOLLAR);
}

// Two amounts of money are equal when they are within a cent.
export function isSameAmount(firstCents: number, secondCents: number): boolean {
  return Math.abs(firstCents - secondCents) <= 1;
}

// "$15,003.25", "-$4,477.00". A ratio in cents is rounded here, for display only.
export function formatDollars(cents: number): string {
  const dollars = Math.abs(Math.round(cents)) / CENTS_PER_DOLLAR;
  const text = dollars.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return cents < 0 ? `-$${text}` : `$${text}`;
}
