import { notFound } from "next/navigation";
import { BrandDetailHeader } from "@/components/brand-detail-header";
import { CampaignBreakdown } from "@/components/campaign-breakdown";
import { FigureList } from "@/components/figure-list";
import { PeriodSwitch } from "@/components/period-switch";
import { WeeklyChart } from "@/components/weekly-chart";
import { WeeklyTable } from "@/components/weekly-table";
import { requireAdmin } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { loadAdminBrandDetail } from "@/server/projections/admin-brand-detail";
import { periodFromUrl } from "@/server/projections/period-choice";
import { AdminRail } from "../../admin-rail";

// The admin's view of one brand: every weekly column, internal ones included.
// No page-level metadata, as on the overview: it would name the brand on a 403.
// The campaigns come before the weekly table, so a flagged campaign is in reach
// (task 9.6 critique), and all of it sits under the period switch that drives it.
export default async function AdminBrandPage({ params, searchParams }: PageProps<"/admin/brands/[slug]">) {
  requireAdmin(await readSession());
  const detail = await loadAdminBrandDetail((await params).slug, periodFromUrl((await searchParams).period));
  if (!detail) notFound();
  return (
    <div className="flex flex-1">
      <AdminRail />
      <main className="mx-auto flex w-full max-w-6xl min-w-0 flex-1 flex-col gap-6 px-8 py-6">
        <BrandDetailHeader card={detail.card} overviewHref={detail.overviewHref} />
        <section aria-labelledby="note-heading" className="flex flex-col gap-1.5 rounded-lg bg-muted px-5 py-4">
          <h2 id="note-heading" className="text-sm font-semibold">
            Brands-tab note (internal)
          </h2>
          <p className="text-sm text-subtle-foreground">{detail.internalNotes}</p>
        </section>
        <section aria-labelledby="weeks-heading" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="weeks-heading" className="text-section">
              Weeks
            </h2>
            <PeriodSwitch choice={detail.periods} />
          </div>
          <div className="rounded-lg border bg-card p-5 shadow-xs">
            <FigureList figures={detail.card.figures} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" />
          </div>
          <WeeklyChart chart={detail.chart} />
          <CampaignBreakdown breakdown={detail.campaigns} />
          <WeeklyTable table={detail.table} labelledBy="weeks-heading" />
        </section>
      </main>
    </div>
  );
}
