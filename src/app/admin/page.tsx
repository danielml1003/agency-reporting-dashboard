import { AttentionList } from "@/components/attention-list";
import { BrandCard } from "@/components/brand-card";
import { PeriodSwitch } from "@/components/period-switch";
import { requireAdmin } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { loadAdminOverview } from "@/server/projections/admin-overview";
import { periodFromUrl } from "@/server/projections/period-choice";
import { AdminRail } from "./admin-rail";

// No page-level metadata: Next.js sends it even with a 403, so a refused
// response would still name the page. Reading the session makes the page
// render per request (Decision 14).
export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  requireAdmin(await readSession());
  const overview = await loadAdminOverview(periodFromUrl((await searchParams).period));
  return (
    <div className="flex flex-1">
      <AdminRail current="overview" />
      <main className="mx-auto flex w-full max-w-6xl min-w-0 flex-1 flex-col gap-6 px-8 py-6">
        <header>
          <h1 className="text-title">Admin overview</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Data up to {overview.dataEndsOn}</p>
        </header>
        <AttentionList items={overview.attention} period={overview.periods.selected} />
        <section aria-labelledby="brands-heading" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="brands-heading" className="text-section">
              Brands
            </h2>
            <PeriodSwitch choice={overview.periods} />
          </div>
          {/* One brand per row, its figures in four columns, so each label sits
              on one line and the same figure lines up across brands. */}
          <div className="flex flex-col gap-4">
            {overview.cards.map((card) => (
              <BrandCard key={card.slug} card={card} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
