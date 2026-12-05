import { createCn } from "cn/config"

// The type scale in globals.css (task 9.1 direction); keep the two in step.
// The merger can't know these sizes, so it would read text-label as a colour
// and drop it beside text-muted-foreground; naming them as font sizes keeps both.
const TYPE_SCALE = ["title", "section", "figure", "table", "label"]

export const cn = createCn({
  extend: { classGroups: { "font-size": [{ text: TYPE_SCALE }] } },
})
