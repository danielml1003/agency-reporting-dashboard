// The attention list's columns (level, item, suggestion), shared by its heading
// row and its items so they line up (task 9.1 direction). The item column
// keeps a floor and the larger share; where the list is narrower than 48rem
// (enlarged text, zoom) the suggestion drops under the item instead of
// squeezing it (task 9.6 audit). The right gutter holds each row's chevron.
export const ATTENTION_COLUMNS =
  "grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-6 pr-12 pl-5 @3xl:grid-cols-[6.5rem_minmax(16rem,3fr)_minmax(0,2fr)]";

// The suggestion's place: under the item when stacked, its own column otherwise.
export const SUGGESTION_COLUMN = "col-start-2 @3xl:col-start-auto";
