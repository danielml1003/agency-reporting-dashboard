import type { BannerState, BudgetBanner } from "@/server/projections/brand-report";

// Brand pages stay calm (task 9.1 direction): the admin alarm colours never
// appear here. A low or negative balance takes the one caution amber; enough
// budget is a plain panel.
const STATE_STYLES: Record<BannerState, string> = {
  "on-credit": "border-caution/30 bg-caution-soft",
  "runs-out-soon": "border-caution/30 bg-caution-soft",
  "enough-budget": "bg-card shadow-xs",
};

// The banner that opens a brand's report (Decision 6, brand-report spec).
export function BudgetBannerView({ banner }: { banner: BudgetBanner }) {
  return (
    <section
      aria-label="Budget"
      data-banner-state={banner.state}
      className={`rounded-lg border px-5 py-4 ${STATE_STYLES[banner.state]}`}
    >
      <p className="font-medium">{banner.text}</p>
    </section>
  );
}
