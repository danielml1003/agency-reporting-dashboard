import { Badge } from "@/components/ui/badge";
import type { DataIssueEntry } from "@/server/projections/data-issues";

type ToldAnswer = Pick<DataIssueEntry, "changesWhatBrandWasTold" | "hasChangedWhatBrandWasTold">;

// A data issue's "Changes what the brand was told": a "Yes" takes the corrected
// pill, so those entries stand out down the log; "No" is muted. Same words.
export function ToldMark({ answer }: { answer: ToldAnswer }) {
  if (!answer.hasChangedWhatBrandWasTold) return <span className="text-muted-foreground">{answer.changesWhatBrandWasTold}</span>;
  return (
    <Badge variant="outline" className="border-corrected/20 bg-corrected-soft text-corrected">
      {answer.changesWhatBrandWasTold}
    </Badge>
  );
}
