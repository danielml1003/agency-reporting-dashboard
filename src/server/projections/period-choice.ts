import "server-only";

import { PERIOD_IDS, PERIOD_LABELS, type PeriodId } from "@/domain/periods";

export type { PeriodId } from "@/domain/periods";
// Pages read the period from the URL through here (Decision 14 layers).
export { periodFromUrl } from "@/domain/periods";

export type PeriodOption = { id: PeriodId; label: string };

// What the period switch shows (Decision 3): the four periods and the one in use.
export type PeriodChoice = {
  selected: PeriodId;
  options: PeriodOption[];
};

export function periodChoice(selected: PeriodId): PeriodChoice {
  return { selected, options: PERIOD_IDS.map((id) => ({ id, label: PERIOD_LABELS[id] })) };
}

// Where an admin goes back to the overview from a brand's detail or its
// report, on the period being read (Decision 17).
export function adminOverviewHref(period: PeriodId): string {
  return `/admin?period=${period}`;
}
