const CENTS_PER_DOLLAR = 100;

// Money is rounded to whole cents once, at load, then kept in cents
// (CLAUDE.md, "Types and values").
export function toCents(dollars: number): number {
  return Math.round(dollars * CENTS_PER_DOLLAR);
}

// Dollars to the cent, for a chart's scale; display text uses the formatters below.
export function toDollars(cents: number): number {
  return Math.round(cents) / CENTS_PER_DOLLAR;
}

// Two amounts of money are equal when they are within a cent.
export function isSameAmount(firstCents: number, secondCents: number): boolean {
  return Math.abs(firstCents - secondCents) <= 1;
}

// "$0.69": an amount per $1, such as revenue per $1 of spend, for display only.
export function formatDollarRatio(dollarsPerDollar: number): string {
  return formatDollars(dollarsPerDollar * CENTS_PER_DOLLAR);
}

// "$6,802", "−$4,477": to the nearest dollar, for display only.
export function formatWholeDollars(cents: number): string {
  const dollars = Math.round(Math.abs(cents) / CENTS_PER_DOLLAR);
  return withSign(cents < 0 && dollars > 0, dollars.toLocaleString("en-US", { maximumFractionDigits: 0 }));
}

// "$15,003.25", "−$4,477.00". A ratio in cents is rounded here, for display only.
export function formatDollars(cents: number): string {
  const roundedCents = Math.round(cents);
  const dollars = Math.abs(roundedCents) / CENTS_PER_DOLLAR;
  const text = dollars.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return withSign(roundedCents < 0, text);
}

// The specs write negative money with the minus sign (U+2212), as in
// "Your balance is −$4,477.", not with a hyphen.
const MINUS_SIGN = "−";

function withSign(isNegative: boolean, text: string): string {
  return isNegative ? `${MINUS_SIGN}$${text}` : `$${text}`;
}
