import Link from "next/link";
import { AttentionList } from "@/components/attention-list";
import { BrandCard } from "@/components/brand-card";
import { PeriodSwitch } from "@/components/period-switch";
import { requireAdmin } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { loadAdminOverview } from "@/server/projections/admin-overview";
import { periodFromUrl } from "@/server/projections/period-choice";
import { SignOutButton } from "../sign-out-button";

// No page-level metadata: Next.js sends it even with a 403, so a refused
// response would still name the page. Reading the session makes the page
// render per request (Decision 14).
export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  requireAdmin(await readSession());
  const overview = await loadAdminOverview(periodFromUrl((await searchParams).period));
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Admin overview</h1>
          <p className="text-sm text-muted-foreground">Data up to {overview.dataEndsOn}</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/admin/data-issues" className="text-sm underline-offset-4 hover:underline">
            Data issues
          </Link>
          <SignOutButton />
        </div>
      </header>
      <AttentionList items={overview.attention} />
      <section aria-labelledby="brands-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="brands-heading" className="text-lg font-semibold">
            Brands
          </h2>
          <PeriodSwitch choice={overview.periods} />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {overview.cards.map((card) => (
            <BrandCard key={card.slug} card={card} />
          ))}
        </div>
      </section>
    </main>
  );
}
