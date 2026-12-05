// A brand's internal note under an attention item (Decision 5), tinted so it
// reads as internal. It sits under the item's own text at a reading width, so
// its lines stay short beside the suggestion.
export function InternalNote({ note }: { note: string }) {
  return (
    <p className="col-start-2 mt-1 max-w-prose rounded-md bg-muted px-3 py-2 text-sm text-subtle-foreground">
      <span className="font-medium text-foreground">Internal note: </span>
      {note}
    </p>
  );
}
