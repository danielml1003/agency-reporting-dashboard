import { ChevronRight } from "lucide-react";
import type { AttentionItem } from "@/server/projections/admin-overview";
import { ATTENTION_COLUMNS, SUGGESTION_COLUMN } from "./attention-columns";
import { InternalNote } from "./internal-note";
import { LevelBadge } from "./level-badge";
import { RowLink } from "./row-link";

// One item: what happened, why it matters and what to do, with the brand's
// internal note where it bears on the suggestion (Decision 5). The whole row
// opens the item (Decision 17): a brand item from its title, and the item
// about all brands from its suggestion, which names the data-issues log, so
// the rail's "Data issues" stays the only link by that name. Every row reads
// as a link the same way: a chevron that darkens, a tint and an underline on
// hover. The tint stays slate-50, where the grey reason text keeps 4.5:1.
export function AttentionEntry({ item, href }: { item: AttentionItem; href: string }) {
  const isBrandItem = item.brandSlug !== null;
  return (
    <li className={`${ATTENTION_COLUMNS} group relative gap-y-1 py-3 hover:bg-background`}>
      <div className="pt-0.5">
        <LevelBadge level={item.level} />
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-medium">
          {isBrandItem ? <RowLink href={href}>{item.title}</RowLink> : item.title}
        </p>
        <p className="text-sm text-muted-foreground">{item.reason}</p>
      </div>
      <p className={`text-sm ${SUGGESTION_COLUMN}`}>
        {/* The column heading shows "Suggested"; the label stays for screen readers. */}
        <span className="sr-only">Suggested: </span>
        {isBrandItem ? item.suggestion : <RowLink href={href} className="font-medium">{item.suggestion}</RowLink>}
      </p>
      {item.brandNote && <InternalNote note={item.brandNote} />}
      <ChevronRight
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground group-hover:text-foreground"
      />
    </li>
  );
}
