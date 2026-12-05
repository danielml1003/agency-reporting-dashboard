import { BudgetBannerView } from "@/components/budget-banner";
import { OverviewBackLink } from "@/components/overview-back-link";
import { PeriodSummaryView } from "@/components/period-summary";
import { PeriodSwitch } from "@/components/period-switch";
import { WeeklyChart } from "@/components/weekly-chart";
import { WeeklyTable } from "@/components/weekly-table";
import { requireBrand } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { loadBrandReport } from "@/server/projections/brand-report";
import { adminOverviewHref, periodFromUrl } from "@/server/projections/period-choice";
import { SignOutButton } from "../../sign-out-button";

// A brand's own report (brand-report spec): one fixed set of sections, built
// from the allowlist (Decision 9). The admin sees exactly the same page, plus
// the way back to the overview, which a brand account never receives
// (Decision 17). No page-level metadata: Next.js sends it even with a 403, so
// a refused response would still name the brand.
export default async function BrandPage({ params, searchParams }: PageProps<"/brand/[slug]">) {
  const { slug } = await params;
  const session = await readSession();
  await requireBrand(session, slug);
  const report = await loadBrandReport(slug, periodFromUrl((await searchParams).period));
  const isAdmin = session?.role === "admin";
  // Wider than the admin pages, which carry a rail: more of the weekly table's
  // columns fit before it scrolls.
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-8 py-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          {isAdmin && <OverviewBackLink href={adminOverviewHref(report.periods.selected)} />}
          <h1 className="text-title">{report.name}</h1>
          <p className="text-sm text-muted-foreground">Weekly report</p>
        </div>
        <SignOutButton />
      </header>
      <BudgetBannerView banner={report.banner} />
      <section aria-labelledby="summary-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="summary-heading" className="text-section">
            Summary
          </h2>
          <PeriodSwitch choice={report.periods} />
        </div>
        <PeriodSummaryView summary={report.summary} />
      </section>
      <section aria-labelledby="chart-heading" className="flex flex-col gap-4">
        <h2 id="chart-heading" className="text-section">
          Cost per new customer by week
        </h2>
        <WeeklyChart chart={report.chart} />
      </section>
      <section aria-labelledby="weeks-heading" className="flex flex-col gap-4">
        <h2 id="weeks-heading" className="text-section">
          Weeks
        </h2>
        <WeeklyTable table={report.table} labelledBy="weeks-heading" />
      </section>
    </main>
  );
}
