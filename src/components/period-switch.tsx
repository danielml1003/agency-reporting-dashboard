"use client";

import { usePathname, useRouter } from "next/navigation";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { PeriodChoice } from "@/server/projections/period-choice";

// Decision 3: the period lives in the URL, so a page renders it on the server
// and a link keeps it. Its options wrap rather than overflow when text is
// enlarged (task 9.6 audit).
export function PeriodSwitch({ choice }: { choice: PeriodChoice }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={0}
      aria-label="Period"
      className="max-w-full flex-wrap bg-card shadow-xs"
      value={choice.selected}
      onValueChange={(value) => {
        // Clicking the selected period again clears the value: keep it.
        if (value) router.push(`${pathname}?period=${value}`, { scroll: false });
      }}
    >
      {choice.options.map((option) => (
        <ToggleGroupItem
          key={option.id}
          value={option.id}
          className="shadow-none group-data-[spacing=0]/toggle-group:px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
