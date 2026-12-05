import { Badge } from "@/components/ui/badge";
import type { AttentionLevel } from "@/server/projections/admin-overview";

// A brand with no item on the list is on track (admin-overview spec).
export type StatusLevel = AttentionLevel | "on-track";

const LEVEL_STYLES: Record<StatusLevel, { label: string; className: string }> = {
  critical: { label: "Critical", className: "border-red-500/40 bg-red-500/15 text-red-300" },
  urgent: { label: "Urgent", className: "border-orange-500/40 bg-orange-500/15 text-orange-300" },
  review: { label: "Review", className: "border-amber-400/40 bg-amber-400/15 text-amber-200" },
  opportunity: { label: "Opportunity", className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300" },
  data: { label: "Data", className: "border-sky-500/40 bg-sky-500/15 text-sky-300" },
  "on-track": { label: "On track", className: "border-border bg-muted text-muted-foreground" },
};

export function LevelBadge({ level }: { level: StatusLevel }) {
  const { label, className } = LEVEL_STYLES[level];
  return (
    <Badge variant="outline" className={className}>
      {label}
    </Badge>
  );
}
