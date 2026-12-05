import { Badge } from "@/components/ui/badge";
import type { BrandStatus } from "@/server/projections/admin-overview";

// The level colours are the task 9.1 tokens in globals.css, for admin pages only.
const LEVEL_STYLES: Record<BrandStatus, { label: string; className: string }> = {
  critical: { label: "Critical", className: "border-critical/20 bg-critical-soft text-critical" },
  urgent: { label: "Urgent", className: "border-urgent/20 bg-urgent-soft text-urgent" },
  review: { label: "Review", className: "border-review/20 bg-review-soft text-review" },
  opportunity: { label: "Opportunity", className: "border-opportunity/20 bg-opportunity-soft text-opportunity" },
  data: { label: "Data", className: "border-data/20 bg-data-soft text-data" },
  "on-track": { label: "On track", className: "border-border bg-card text-muted-foreground" },
};

export function LevelBadge({ level }: { level: BrandStatus }) {
  const { label, className } = LEVEL_STYLES[level];
  return (
    <Badge variant="outline" className={className}>
      {label}
    </Badge>
  );
}
