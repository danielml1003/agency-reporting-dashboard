import type { AttentionItem } from "@/server/projections/admin-overview";
import { LevelBadge } from "./level-badge";

// One item: what happened, why it matters and what to do, with the brand's
// internal note beside the suggestion where it bears on it (Decision 5).
export function AttentionEntry({ item }: { item: AttentionItem }) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border bg-card p-4 sm:flex-row sm:gap-4">
      <div className="w-28 shrink-0">
        <LevelBadge level={item.level} />
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="font-medium">{item.title}</p>
        <p className="text-sm text-muted-foreground">{item.reason}</p>
        <p className="text-sm">
          <span className="font-medium">Suggested: </span>
          {item.suggestion}
        </p>
        {item.brandNote && (
          <p className="rounded-md border border-dashed px-3 py-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Internal note: </span>
            {item.brandNote}
          </p>
        )}
      </div>
    </li>
  );
}
