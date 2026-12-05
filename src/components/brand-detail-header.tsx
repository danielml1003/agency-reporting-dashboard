import Link from "next/link";
import type { AdminBrandCard } from "@/server/projections/admin-overview";
import { LevelBadge } from "./level-badge";

// The admin detail's header: back to the overview on the same period, the
// brand with its status, and the report the brand sees.
export function BrandDetailHeader({ card, overviewHref }: { card: AdminBrandCard; overviewHref: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <Link href={overviewHref} className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          ← Admin overview
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-title">{card.name}</h1>
          <LevelBadge level={card.status} />
        </div>
      </div>
      <Link href={card.reportHref} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        Open {card.name}&apos;s report
      </Link>
    </header>
  );
}
