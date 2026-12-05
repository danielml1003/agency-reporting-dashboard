import type { AttentionItem } from "@/server/projections/admin-overview";
import { AttentionEntry } from "./attention-entry";

// Decision 4: the ranked "needs attention today" list, first on the overview.
export function AttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <section aria-labelledby="attention-heading" className="flex flex-col gap-3">
      <h2 id="attention-heading" className="text-lg font-semibold">
        Needs attention today
      </h2>
      <ol className="flex flex-col gap-3">
        {items.map((item) => (
          <AttentionEntry key={`${item.ruleId}:${item.brandSlug ?? "all"}:${item.title}`} item={item} />
        ))}
      </ol>
    </section>
  );
}
