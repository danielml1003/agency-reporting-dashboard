import type { PeriodId } from "@/server/projections/period-choice";

// Decision 17: an item opens its brand's detail on the selected period, and
// the item about all brands (the data-issue count) opens the data-issues page.
export function attentionHref(brandSlug: string | null, period: PeriodId): string {
  if (brandSlug === null) return "/admin/data-issues";
  return `/admin/brands/${brandSlug}?period=${period}`;
}
