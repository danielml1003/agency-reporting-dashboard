import { isSameAmount } from "./money";
import { MEASURE_FIELDS, type Measures } from "./report-data";

const ZERO_MEASURES: Measures = {
  spendCents: 0,
  impressions: 0,
  linkClicks: 0,
  metaPurchases: 0,
  orders: 0,
  newCustomers: 0,
  revenueCents: 0,
};

export function sumMeasures(rows: readonly Measures[]): Measures {
  return rows.reduce<Measures>((total, row) => combineMeasures(total, row, 1), ZERO_MEASURES);
}

// What `second` has beyond `first`, measure by measure.
export function measuresGap(first: Measures, second: Measures): Measures {
  return combineMeasures(second, first, -1);
}

// Money is compared with a one-cent tolerance; counts must be equal.
export function isSameMeasure(field: keyof Measures, first: number, second: number): boolean {
  return isMoneyField(field) ? isSameAmount(first, second) : first === second;
}

// The measures on which `first` and `second` disagree.
export function differingMeasures(first: Measures, second: Measures): (keyof Measures)[] {
  return MEASURE_FIELDS.filter((field) => !isSameMeasure(field, first[field], second[field]));
}

export function pickMeasures(row: Measures): Measures {
  return combineMeasures(ZERO_MEASURES, row, 1);
}

function isMoneyField(field: keyof Measures): boolean {
  return field.endsWith("Cents");
}

function combineMeasures(first: Measures, second: Measures, sign: 1 | -1): Measures {
  return {
    spendCents: first.spendCents + sign * second.spendCents,
    impressions: first.impressions + sign * second.impressions,
    linkClicks: first.linkClicks + sign * second.linkClicks,
    metaPurchases: first.metaPurchases + sign * second.metaPurchases,
    orders: first.orders + sign * second.orders,
    newCustomers: first.newCustomers + sign * second.newCustomers,
    revenueCents: first.revenueCents + sign * second.revenueCents,
  };
}
