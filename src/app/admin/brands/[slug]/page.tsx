import Link from "next/link";
import { notFound } from "next/navigation";
import { CampaignBreakdown } from "@/components/campaign-breakdown";
import { FigureList } from "@/components/figure-list";
import { LevelBadge } from "@/components/level-badge";
import { PeriodSwitch } from "@/components/period-switch";
import { WeeklyChart } from "@/components/weekly-chart";
import { WeeklyTable } from "@/components/weekly-table";
import { requireAdmin } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { loadAdminBrandDetail } from "@/server/projections/admin-brand-detail";
import { periodFromUrl } from "@/server/projections/period-choice";
import { SignOutButton } from "../../../sign-out-button";

// The admin's view of one brand: every weekly column, internal ones included.
// No page-level metadata, as on the overview: it would name the brand on a 403.
export default async function AdminBrandPage({ params, searchParams }: PageProps<"/admin/brands/[slug]">) {
  requireAdmin(await readSession());
  const detail = await loadAdminBrandDetail((await params).slug, periodFromUrl((await searchParams).period));
  if (!detail) notFound();
  const { card } = detail;
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link href={detail.overviewHref} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            ← Admin overview
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold">{card.name}</h1>
            <LevelBadge level={card.status} />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link href={card.reportHref} className="text-sm underline-offset-4 hover:underline">
            Open {card.name}&apos;s report
          </Link>
          <SignOutButton />
        </div>
      </header>
      <section aria-labelledby="note-heading" className="flex flex-col gap-2 rounded-lg border border-dashed p-4">
        <h2 id="note-heading" className="text-sm font-semibold">
          Brands-tab note (internal)
        </h2>
        <p className="text-sm text-muted-foreground">{detail.internalNotes}</p>
      </section>
      <section aria-labelledby="weeks-heading" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="weeks-heading" className="text-lg font-semibold">
            Weeks
          </h2>
          <PeriodSwitch choice={detail.periods} />
        </div>
        <FigureList figures={card.figures} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" />
        <WeeklyChart chart={detail.chart} />
        <WeeklyTable table={detail.table} />
      </section>
      <CampaignBreakdown breakdown={detail.campaigns} />
    </main>
  );
}
