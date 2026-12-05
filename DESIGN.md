---
name: Agency reporting
description: A light, calm weekly reporting dashboard for an agency team and the brands it serves.
colors:
  background: "#f8fafc"
  foreground: "#0f172a"
  card: "#ffffff"
  primary: "#2563eb"
  primary-foreground: "#ffffff"
  primary-hover: "#1d4ed8"
  muted: "#f1f5f9"
  muted-foreground: "#64748b"
  subtle-foreground: "#475569"
  border: "#e2e8f0"
  input: "#cbd5e1"
  field-border: "#8492a6"
  ring: "#2563eb"
  selection: "#dbeafe"
  destructive: "#dc2626"
  critical: "#b91c1c"
  critical-soft: "#fef2f2"
  urgent: "#c2410c"
  urgent-soft: "#fff7ed"
  review: "#a16207"
  review-soft: "#fefce8"
  opportunity: "#15803d"
  opportunity-soft: "#f0fdf4"
  data: "#475569"
  data-soft: "#f1f5f9"
  caution: "#b45309"
  caution-soft: "#fffbeb"
  corrected: "#1d4ed8"
  corrected-soft: "#eff6ff"
  chart-bar: "#5291f7"
  chart-bar-partial: "#bfdbfe"
  chart-target: "#0f172a"
  chart-estimate: "#64748b"
typography:
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: "1.75rem"
    letterSpacing: "-0.01em"
  section:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: "1.375rem"
  figure:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: "2rem"
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.25rem"
    fontFeature: "tnum"
  table:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: "1.25rem"
    fontFeature: "tnum"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1rem"
rounded:
  sm: "0.3rem"
  md: "0.4rem"
  lg: "0.5rem"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  panel: "20px"
  section: "24px"
  page: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  button-outline-hover:
    backgroundColor: "{colors.muted}"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "4px 12px"
    height: "36px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "20px"
  pill-critical:
    backgroundColor: "{colors.critical-soft}"
    textColor: "{colors.critical}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  pill-urgent:
    backgroundColor: "{colors.urgent-soft}"
    textColor: "{colors.urgent}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  pill-review:
    backgroundColor: "{colors.review-soft}"
    textColor: "{colors.review}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  pill-opportunity:
    backgroundColor: "{colors.opportunity-soft}"
    textColor: "{colors.opportunity}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  pill-data:
    backgroundColor: "{colors.data-soft}"
    textColor: "{colors.data}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  pill-on-track:
    backgroundColor: "{colors.card}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  pill-corrected:
    backgroundColor: "{colors.corrected-soft}"
    textColor: "{colors.corrected}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  pill-neutral-mark:
    backgroundColor: "{colors.card}"
    textColor: "{colors.subtle-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    height: "20px"
  period-switch-option:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    padding: "0 12px"
    height: "32px"
  period-switch-option-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
  rail-link:
    textColor: "{colors.subtle-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 10px"
  rail-link-current:
    textColor: "{colors.primary}"
  budget-banner-caution:
    backgroundColor: "{colors.caution-soft}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "16px 20px"
  corrected-cell:
    backgroundColor: "{colors.corrected-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.table}"
    height: "44px"
  internal-note:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.subtle-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
---

# Design System: Agency reporting

## Overview

**Creative North Star: "The Calm Ledger"**

A light reporting dashboard in the category's familiar shape, held to the precision of Stripe Dashboard and Mercury. A slate-50 ground carries white panels with a hairline slate border and an 8px corner; text is near-black slate; one blue does every interactive job: links, the selected period, the current place in the rail, the primary button and the focus ring. Nothing is decorative. Every colour beyond slate and that blue is a word with a meaning: an attention level, a caution, a correction, a chart role.

The density is that of a working tool read at a desk: 14px body, 13px tables with 44px rows, figures set large (24px/700) only where a number is the point. Inter with tabular figures everywhere, so columns of money line up in tables, cards and running text alike. The admin pages carry a white side rail and the five attention levels; the brand pages drop both and stay calm, with slate, the blue, the corrected tint and a single amber.

The system is light only and desktop only (Decision 17). The restyle changes how things look, never what they say: wording, marks and badge levels come from the projections, and the system dresses them without rewriting them.

**Key Characteristics:**
- Slate-50 ground, white bordered panels, 8px radius, one barely-there shadow (shadow-xs).
- One blue accent for links, selection, current place and focus; never as decoration.
- Tinted pills with dark text for every status; the pill always carries its word.
- Inter, tabular figures on the body, a five-step named type scale.
- One 2px solid blue focus outline, offset 2px.
- Admin pages show alarm colours; brand pages never do.

## Colors

Cool slate neutrals with a single saturated blue, plus a small set of semantic tints that each mean one thing.

### Primary
- **Ledger Blue** (primary): links, the selected period option, the current rail item (on an 8% blue wash), the primary button and the focus ring. 5.2:1 on white.
- **Pressed Ledger Blue** (primary-hover): the primary button's hover.

### Neutral
- **Slate Paper** (background): the page ground; also the hover tint on attention rows and the brand-card footer.
- **White Panel** (card): every panel, the rail, the chart, the tables, the inputs and outline controls.
- **Ink Slate** (foreground): body text, titles, the chart's target line.
- **Quiet Slate** (muted-foreground): secondary text, column headings, labels, axis ticks, the chart's estimate stroke. 4.76:1 on white, 4.55:1 on the ground; it fails on the muted fill (4.34:1), so it never sits there.
- **Subtle Slate** (subtle-foreground): a step darker for text that must hold on tints: internal notes, "(report said …)" old figures, week sentences, neutral week marks, rail links. 7.6:1 on white.
- **Hairline Slate** (border): panel edges, row dividers, chart gridlines.
- **Control Slate** (input): outline buttons, the period switch, the x-axis line, the scrollbar thumb.
- **Field Edge** (field-border): text-field borders only; 3.16:1 on white, because a field's edge is all that marks it out on a white card.
- **Muted Fill** (muted): internal-note blocks, the brands-tab note panel, hover fills on rail links and outline controls, the chart's hover cursor.
- **Selection Blue** (selection): text selection.

### Attention levels (admin pages only)
- **Critical** (critical on critical-soft), **Urgent** (urgent on urgent-soft), **Review** (review on review-soft), **Opportunity** (opportunity on opportunity-soft), **Data** (data on data-soft). Each is a 700-weight text colour on its 50-weight tint, with a border at 20% of the text colour. All five clear 4.5:1 (4.76–5.91:1). "On track" is a neutral pill: muted-foreground on white with the hairline border.

### Brand-page and shared semantics
- **Caution Amber** (caution, caution-soft): the one warm colour a brand page may show, on the budget banner when the balance is low or negative. The banner text stays Ink Slate; amber is the fill and a 30% border.
- **Correction Blue** (corrected, corrected-soft): a corrected week. The "Corrected" pill, the tint on changed cells, and the "Yes" pill on the data-issues log.
- **Error Red** (destructive): the sign-in error line only.

### Chart
- **Soft Bar Blue** (chart-bar): measured weekly bars; 3.1:1 on white so a bar's edge reads.
- **Partial Bar Blue** (chart-bar-partial): the partial week's fill, outlined in Soft Bar Blue.
- **Target Ink** (chart-target): the dashed target line and its label.
- **Estimate Slate** (chart-estimate): the dashed estimate outline and its "estimate" label. Slate-500 rather than the direction's slate-400, so the dashed outline keeps 3:1.

### Named Rules
**The One Blue Rule.** Blue means "you can act here" or "this is selected". It is never a decorative fill, and no second accent hue exists.

**The Calm Brand Rule.** Brand pages never show critical, urgent, review, opportunity or data colours. A brand page holds slate, the blue, Correction Blue and Caution Amber, nothing else.

**The Word Carries It Rule.** Colour is never the only signal. Every level, mark and state is a pill or line with its word in it; the tint only reinforces.

**The 4.5 Floor Rule.** Every text-on-fill pair in the system is at least 4.5:1. Non-text edges that alone define a shape (field borders, bar edges, the estimate outline) hold 3:1.

## Typography

**Display Font:** Inter (variable, via next/font), falling back to the system sans.
**Body Font:** Inter.

**Character:** One neutral grotesque doing every job, its hierarchy carried by size and weight rather than by a second face. Tabular figures are on for the whole body, so every number lines up.

### Hierarchy
- **Title** (700, 1.375rem / 1.75rem, -0.01em): one per page, the page's h1.
- **Section** (600, 0.9375rem / 1.375rem): panel and section headings, brand-card names, the product name on sign-in.
- **Figure** (700, 1.5rem / 2rem, -0.02em): headline figures on brand cards, the period summary and the brand detail.
- **Body** (400 or 500, 0.875rem / 1.25rem): running text, attention items, links, buttons, banner text.
- **Table** (400, 0.8125rem / 1.25rem): every table body.
- **Label** (500 in pills and headings, 400 for small print; 0.75rem / 1rem): column headings, figure labels and their details, pills, chart captions and ticks, "(report said …)".

### Named Rules
**The Named Scale Rule.** Text sizes come from the five named steps plus Tailwind's text-sm for body. The scale lives in the @theme block of globals.css, and TYPE_SCALE in src/lib/utils.ts must list the same names so the class merger treats them as sizes.

**The Tabular Rule.** Figures are tabular everywhere, not only in tables. Negative money takes a true minus sign.

## Layout

Desktop only, at laptop and desktop widths (Decision 17).

- **Admin frame:** a sticky, full-height white rail 232px wide (14.5rem) with a right hairline, then a main column capped at 72rem (max-w-6xl), with 32px side padding and 24px top and bottom.
- **Brand frame:** no rail; one column capped at 80rem (max-w-7xl), wider so more of the weekly table fits before it scrolls. Same 32px / 24px padding.
- **Rhythm:** a 4px grid. 24px between page sections, 16px between a section heading row and its panels and between stacked brand cards, 20px inside panels, 12px between table cells with 20px at the table's outer edges.
- **Section heading rows:** the heading on the left and, where a period applies, the period switch on the right, wrapping under it when space runs out.
- **Brand cards** stack one per row so the same figure lines up across brands; figures sit in a four-column grid (two below 64rem).
- **The attention list** is a CSS grid table (6.5rem level, item, suggestion) inside a size container: below 48rem of its own width the suggestion drops under the item instead of squeezing it.
- **Reading width:** the data-issues log and long notes stay at 48rem (max-w-3xl) or 65ch (max-w-prose) even inside the wider frame.

## Elevation & Depth

Flat, with one ambient whisper. Depth comes from tonal layering (white panels on slate-50) and hairline borders; every panel, outline control and input carries shadow-xs so it sits a hair above the ground. The only stronger shadow is the chart tooltip's, the one element that floats over content.

### Shadow Vocabulary
- **Panel whisper** (`box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)`): panels, cards, outline buttons, inputs, the period switch.
- **Floating** (`box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`): the chart tooltip only.

### Named Rules
**The Border-First Rule.** A panel is defined by its 1px hairline border and white fill; the shadow is never the thing that separates it. Internal notes and the brands-tab note are the exception: muted fill, no border, no shadow, so they read as set apart from the report.

## Shapes

Gently rounded and rectangular. Panels and the budget banner take 8px; buttons, inputs, the period switch, rail links, internal notes and the tooltip take about 6px; pills are fully rounded (20px tall). Chart bars are rounded 3px at the top only, so they sit square on the axis. Dashes are part of the vocabulary: the target line (6 on, 4 off) and the estimate outline (5 on, 4 off, 1.5px) are the system's two dashed marks, and nothing else is dashed.

## Components

### Buttons
Restrained and familiar.
- **Shape:** gently rounded (rounded md), 36px tall, 12px side padding, Body 500.
- **Primary:** Ledger Blue with white text; hover deepens to Pressed Ledger Blue; pressed nudges down 1px. Used once, for Sign in.
- **Outline:** white with a Control Slate border and shadow-xs; hover fills Muted Fill. Used for Sign out.
- **Focus:** the system focus outline (below).

### Pills (badges)
- **Style:** 20px tall, fully rounded, Label 500, tinted fill with text in the matching dark tone and a 20% border.
- **Variants:** the five attention levels and "On track" (admin only); "Corrected" in Correction Blue; neutral marks ("Not tracked", "3 days so far") in Subtle Slate with the hairline border; the data-issues "Yes" in Correction Blue, its "No" as plain Quiet Slate text.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** White Panel on Slate Paper.
- **Shadow Strategy:** Panel whisper (see Elevation & Depth).
- **Border:** 1px Hairline Slate.
- **Internal Padding:** 20px; panel headings sit in a band with 14px vertical padding and a hairline beneath.
- **Brand card:** name (Section) with its status pill at top right, figures in a grid, and a slate-50 footer band holding two blue links.

### Inputs / Fields
- **Style:** white, 36px tall, rounded md, 1px Field Edge border, shadow-xs, a blue caret.
- **Focus:** border turns blue and the system focus outline appears.
- **Error:** the form shows one Error Red line under the fields.

### Navigation
- **Admin rail:** white, 232px, sticky to full height, hairline right edge. The product name in Body 700 at top; links in Body 500 Subtle Slate, rounded md, Muted Fill on hover; the current page semibold in Ledger Blue on an 8% blue wash. Sign out (outline button) sits at the foot. A brand's detail marks no current place.
- **Back link:** "← Admin overview" in Quiet Slate, darkening and underlining on hover; shown on the admin's brand detail and on a brand report only when the admin reads it (Decision 17).

### Period switch
A segmented control (Decision 3: the period lives in the URL). Joined outline toggles, 32px tall, 12px padding, white with Control Slate borders and shadow-xs; the selected option fills Ledger Blue with white text. Options wrap rather than overflow when text is enlarged.

### Attention list (signature, admin)
The overview's first content (Decision 4). A panel with a "Needs attention today" heading band, a Label column-heading row (Level, Item, Suggested) and a divided list. Each row: the level pill, the item title (Body 500) with its reason in Quiet Slate beneath, and the suggestion. The whole row is a link (Decision 17): a stretched link fills the row, the row tints to Slate Paper and the title underlines on hover, and a 16px chevron in the right gutter darkens. A brand's internal note (Decision 5) sits once under the item as a Muted Fill block with a bold "Internal note:" lead. Keyboard focus draws a 2px inset blue ring around the whole row.

### Weekly table (signature, shared)
Table type, 36px heading row in Label, 44px body rows, figures right-aligned. The week column is a sticky row header on white, so it stays while the table scrolls sideways; the last 6rem fades while more columns lie beyond. The scroll area is a named, focusable region, and its focus outline is drawn on the surrounding panel, since the sticky column and fade would cover it on the area itself. A corrected cell (Decision 7) takes the Correction Blue tint with "(report said …)" beneath in Label, Subtle Slate. The week's explaining sentences follow as an unruled full-width row in Subtle Slate, held in view while the table scrolls.

### Weekly chart (signature, shared)
A 260px-tall panel chart of cost per new customer by week. Slim Soft Bar Blue bars (at most 40px wide), top-rounded 3px; the partial week in Partial Bar Blue with a Soft Bar Blue outline. The target is a dashed Target Ink line with its label at the right, and the axis grows to keep it in view. An untracked week's estimate (Decision 8) is an unfilled dashed Estimate Slate outline labelled "estimate", drawn above the target line so the line never crosses its label. Gridlines in Hairline Slate, ticks in Quiet Slate Label, no animation. The tooltip is a small white floating card announced as a status.

### Budget banner (brand)
The first panel on a brand report (Decision 6): one Body 500 sentence in an 8px panel. With enough budget it is a plain white panel; when the balance runs low or goes negative it takes the Caution Amber fill with a 30% amber border. Never an alarm colour.

### Data-issue entry (admin)
One panel per logged fix (Decision 2): a numbered Section heading, then a two-column definition list (14rem terms in Quiet Slate). "Changes what the brand was told" answers with a Correction Blue "Yes" pill or plain "No".

## Do's and Don'ts

### Do:
- **Do** build every surface from slate neutrals plus Ledger Blue; reserve blue for links, selection, current place and focus.
- **Do** put every panel on White Panel with a 1px Hairline Slate border, an 8px radius, 20px padding and shadow-xs.
- **Do** use the one focus treatment: a 2px solid Ledger Blue outline offset 2px (an inset 2px ring where a stretched link outlines a whole row).
- **Do** give every status a pill with its word: tinted fill, dark matching text, 20% border.
- **Do** keep every text pair at 4.5:1 or above; put secondary text that sits on a tint in Subtle Slate, not Quiet Slate.
- **Do** take sizes from the named scale (title, section, figure, table, label) and keep TYPE_SCALE in src/lib/utils.ts in step with globals.css.
- **Do** set figures tabular and right-aligned in tables.
- **Do** use placeholders such as "$1,234.56" or "Brand name" in any mock or example.

### Don't:
- **Don't** show critical, urgent, review, opportunity or data colours on a brand page; a brand page's only warm colour is Caution Amber.
- **Don't** let colour be the only signal for a level, mark or state.
- **Don't** add a second accent hue or use blue as decoration.
- **Don't** add a dark theme: the dark variant is tied to a `.dark` class that nothing sets, and the page declares `color-scheme: light` (Decision 17).
- **Don't** design for phones; the app is desktop only (Decision 17).
- **Don't** put Quiet Slate text on the Muted Fill; it falls to 4.34:1.
- **Don't** use dashes for anything but the target line and the estimate outline, and never draw an estimate as a filled bar (Decision 8).
- **Don't** change wording, marks or levels while restyling; the system dresses what the projections say (Decision 17).
