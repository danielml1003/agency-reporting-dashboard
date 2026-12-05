---
version: 1
slug: "src-app-admin-page-tsx"
primary_target: "src/app/admin/page.tsx"
related_targets: ["src/app/admin/brands/[slug]/page.tsx","src/app/admin/data-issues/page.tsx","src/app/brand/[slug]/page.tsx","src/app/login/page.tsx"]
---

# Surface brief: agency reporting, admin and brand views

## Scope and mode

Operate. The admin overview is the primary surface; the admin brand detail, data issues, the brand report and sign-in share its world (task group 9). Desktop only.

## Audience, job and constraints

- Agency team at 9:00, at a desk: see within a minute which brand needs action today, why, and with what figures, then open that brand.
- Each brand, on a laptop when it chooses: budget left, spend and fee, results against its own target, corrected weeks explained.
- Design Decision 17: the restyle changes how things look, never what they say. Wording, figures, marks, badge levels and the dashed estimate bar keep their spec behaviour. The only additions are the two links Decision 17 names.
- The attention list stays the first content on the admin overview (admin-overview spec).
- Brand pages are calmer: the admin alarm colours never appear on them.

## Chosen direction

The category standard, chosen by the user in the direction round over the roll's Facts Panel and a Facts Panel fusion. Quality bar: Stripe Dashboard and Mercury.

## Direction contract

THESIS: A light, calm reporting dashboard in the category's familiar shape, executed at Stripe Dashboard and Mercury precision. It refuses the dark starter theme with saturated cyan bars, and any borrowed visual world.

OWN-WORLD: Slate-50 ground (#F8FAFC), white panels with 1px slate-200 borders (#E2E8F0) and 8px radius, slate-900 text (#0F172A), slate-500 secondary (#64748B), one blue accent (#2563EB) for links, focus rings and the selected period. Inter with tabular figures: page title 22px/700, section 15px/600, hero figures 24px/700, body 14px, tables 13px, labels 12px. 4px spacing grid: 16–20px panel padding, 24px between sections, 44px table rows. Attention levels as tinted pills with dark text: critical red-700 on red-50, urgent orange-700 on orange-50, review yellow-700 on yellow-50, opportunity green-700 on green-50, data slate-600 on slate-100; admin pages only. Brand pages use slate plus one amber for a low or negative balance. Corrected: a "Corrected" pill in the week cell, a blue-50 tint on changed cells, "(report said …)" beneath in 12px slate-500, the reason row in full width. Estimate: the existing dashed outline bar labelled "estimate", slate-400 stroke. Partial week: a lighter bar and the "3 days so far" pill. Chart: soft blue bars, the target as a dashed slate-900 line drawn above them, with its label.

STORY: The admin reads the ranked list, sees why each item is there, and opens the brand from the item. The brand reads its balance and days left, then its results against target, and trusts every corrected week because the old figure and the reason sit beside it.

FIRST VIEWPORT: A 232px white side rail (Agency reporting; Overview, Data issues; signed-in account and Sign out at the foot). Main column at 32px padding: "Admin overview" with "Data up to Wednesday 2 Dec 2026". First, the "Needs attention today" panel as a table (Level · Item with its reason · Suggested). Each row links to its brand, and a brand's internal note appears once as a tinted "Internal" sub-row. Below: "Brands" with the period switch as a segmented control, and three brand cards.

FORM: The category standard (the standing exit; not on the grounded list), chosen by the user. seed:e7507343ab68045e

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment

Opening the overview and knowing the morning's work from the first table, with each row one click from its brand.

## Unresolved decisions

- Over-target bars in a state colour would need a flag from the projection; Decision 17 keeps projections as they are, so bars stay one colour unless the plan changes.
