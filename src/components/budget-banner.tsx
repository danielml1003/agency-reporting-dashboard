import type { BannerState, BudgetBanner } from "@/server/projections/brand-report";

const STATE_STYLES: Record<BannerState, string> = {
  "on-credit": "border-red-500/40 bg-red-500/10",
  "runs-out-soon": "border-orange-500/40 bg-orange-500/10",
  "enough-budget": "border-emerald-500/30 bg-emerald-500/5",
};

// The banner that opens a brand's report (Decision 6, brand-report spec).
export function BudgetBannerView({ banner }: { banner: BudgetBanner }) {
  return (
    <section aria-label="Budget" data-banner-state={banner.state} className={`rounded-lg border p-4 ${STATE_STYLES[banner.state]}`}>
      <p className="font-medium">{banner.text}</p>
    </section>
  );
}
