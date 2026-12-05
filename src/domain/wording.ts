// Small text helpers shared by the data-issues log and the attention list.

// "a, b and c"
export function joinWithAnd(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

// "week 45", "weeks 39 and 41", "weeks 37 to 39" for consecutive weeks
export function formatWeeks(weekNumbers: readonly number[]): string {
  if (weekNumbers.length === 1) return `week ${weekNumbers[0]}`;
  const isConsecutive = weekNumbers.every((number, index) => index === 0 || number === weekNumbers[index - 1] + 1);
  if (isConsecutive && weekNumbers.length > 2) return `weeks ${weekNumbers[0]} to ${weekNumbers[weekNumbers.length - 1]}`;
  return `weeks ${joinWithAnd(weekNumbers.map(String))}`;
}
