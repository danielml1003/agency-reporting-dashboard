// A brand's internal note under an attention item (Decision 5), tinted so it
// reads as internal; it spans the item and suggestion columns.
export function InternalNote({ note }: { note: string }) {
  return (
    <p className="col-span-2 col-start-2 mt-3 rounded-md bg-muted px-3 py-2 text-sm text-data">
      <span className="font-medium text-foreground">Internal note: </span>
      {note}
    </p>
  );
}
