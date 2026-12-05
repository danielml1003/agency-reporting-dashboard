import { ATTENTION_LEVELS, type AttentionItem, type AttentionLevel } from "./types";

// admin-overview spec: a brand's status is the highest level among its items
// on the list. Null when it has none, which the overview shows as on track.
export function highestLevel(
  items: readonly Pick<AttentionItem, "level" | "brandSlug">[],
  brandSlug: string,
): AttentionLevel | null {
  const ranks = items.filter((item) => item.brandSlug === brandSlug).map((item) => ATTENTION_LEVELS.indexOf(item.level));
  return ranks.length > 0 ? ATTENTION_LEVELS[Math.min(...ranks)] : null;
}
