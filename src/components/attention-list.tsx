import type { AttentionItem } from "@/server/projections/admin-overview";
import type { PeriodId } from "@/server/projections/period-choice";
import { ATTENTION_COLUMNS } from "./attention-columns";
import { AttentionEntry } from "./attention-entry";
import { attentionHref } from "./attention-href";

// Decision 4: the ranked "needs attention today" list, first on the overview,
// laid out as a table of level, item and suggestion (task 9.1 direction).
export function AttentionList({ items, period }: { items: AttentionItem[]; period: PeriodId }) {
  return (
    <section aria-labelledby="attention-heading" className="@container overflow-hidden rounded-lg border bg-card shadow-xs">
      <h2 id="attention-heading" className="border-b px-5 py-3.5 text-section">
        Needs attention today
      </h2>
      <div aria-hidden className={`${ATTENTION_COLUMNS} border-b py-2 text-label font-medium text-muted-foreground`}>
        <span>Level</span>
        <span>Item</span>
        <span className="hidden @3xl:block">Suggested</span>
      </div>
      <ol className="divide-y">
        {items.map((item) => (
          <AttentionEntry
            key={`${item.ruleId}:${item.brandSlug ?? "all"}:${item.title}`}
            item={item}
            href={attentionHref(item.brandSlug, period)}
          />
        ))}
      </ol>
    </section>
  );
}
