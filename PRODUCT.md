# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, equally primary:

- **The agency team** (the admin account). They open the admin view first thing each morning and need to see within a minute which brand needs action today, why, and with what figures.
- **Each brand** (one account each: Nordwell, Lumera Skin, Peak & Pine Coffee). A brand checks its own weekly report: what its budget has left, what was spent and charged, and its results against its own target.
- **The assignment reviewers.** This is a home-assignment submission. Reviewers judge it through a 3–5 minute screen recording and the live link, signing in with all four accounts. They should meet it as a real tool that the two audiences above could use today.

## Product Purpose

A performance marketing agency runs Meta ads for three prepaid brands and used to report from hand-built Excel sheets. Those sheets held errors that had already reached brands, and nothing told the team in the morning which brand needed action. This app replaces the sheets with one cleaned dataset and two views over it: an admin view and a brand view.

Success means:

- The admin view answers "what needs attention today" within a minute.
- Every number traces back to the source, and every number that differs from what a brand was sent is explained.
- No internal data ever reaches a brand's page.

## Positioning

Every figure comes from one cleaned dataset and is computed from raw totals, never from the sheet's own ratios or total rows. Each source error is fixed with its evidence and logged where the team can see it. The attention list follows fixed, explainable rules. The brand page is built on the server, field by field, from an allowlist, so the brand sees its own numbers, corrected and explained, and nothing internal.

## Operating Context

- The data is fixed. It ends Wednesday 2 Dec 2026, and the app treats Thursday 3 Dec 2026 as today. That date comes from the data, never the clock.
- Weeks run Monday to Sunday, from week 37 (7 Sep) to week 49 (30 Nov), which is a partial week of 3 days.
- Each brand prepays a budget. The agency spends it on Meta ads and takes a 15% management fee from it. Each brand has its own target cost per new customer: Nordwell $45, Lumera Skin $55, Peak & Pine Coffee $40.
- The admin view is a morning ritual at a desk. Brands open their report when they want to check on it.
- Desktop only: people use laptops or desktop screens. Phones are out of scope.

## Capabilities and Constraints

- **Admin view:**
  - a ranked "needs attention today" list, with five levels: critical, urgent, review, opportunity and data;
  - one card per brand, and a period switch (This week so far, Last week, Last 4 weeks, Since start);
  - a page per brand with the weekly table and chart, the campaign breakdown where daily data exists, and the internal notes;
  - a data-issues page that lists every fix with its evidence.
- **Brand view:** the same fixed report for every brand:
  - a budget banner;
  - a period summary;
  - a cost-per-new-customer chart against the brand's own target, where an untracked week shows as a labelled estimate;
  - a weekly table that marks corrected weeks with what the report said and why.
- **Never on a brand page:** agency costs, profit, internal comments, Brands-tab notes, payment behaviour, alerts, recommendations, and other brands' data. This is checked against the raw responses, not only the visible page.
- **Read-only.** Nobody edits data or uploads workbooks in the app.
- **Terminology** (use these words everywhere): cost per new customer, spend, management fee, spend plus fee, new customers, revenue, balance, days of budget left, not tracked, corrected, "3 days so far" for a partial week. Negative money takes a true minus sign (−$4,477).
- **Stack:**
  - Next.js 16 App Router with server components, deployed on Vercel.
  - Tailwind CSS v4, with shadcn/ui components copied into `src/components/ui/`, and Recharts for charts.
  - The repo's CLAUDE.md sets the code size limits; for example, a component has at most 120 lines and 5 props.
- **Process:** the plan in `openspec/changes/agency-reporting-dashboard/` outranks habit. Design Decision 17 records the UI kit and the restyle (task group 9): the look changes, the wording and behaviour don't, apart from two links it names. A change of visual direction updates that decision first, then the code.
- **Deferred** (not built, not to be implied): brand-view extras (campaign breakdown, agency notes, top-up history), per-brand settings, live data from Meta or the store, top-up requests, and alerts by email or Slack.

## Brand Commitments

- The app is unbranded. There is no agency name or logo, and none is to be invented; the neutral product name is "Agency reporting".
- The three brand names are used as given in the data.
- The look is the category standard, chosen in the task 9.1 direction round: a light, conventional reporting dashboard, executed at the craft level of Stripe Dashboard and Mercury. No borrowed visual world and no smuggled quirk.

## Evidence on Hand

- The real dataset: `data/weekly-and-daily-reports.xlsx`. It is read-only, never committed, and seeded into Postgres: 3 brands, 39 weeks, 190 daily rows and 9 logged data issues.
- The live app: https://agency-reporting-dashboard-kappa.vercel.app, with four sign-ins (admin, nordwell, lumera, peak).
- Absent, and not to be fabricated: logos, testimonials, client quotes, and any figure not computed from the dataset.

## Product Principles

1. **Attention first.** The morning view leads with what needs action today, ranked, and each item carries its reason and its figures.
2. **Every number is explained.** A correction shows what the report said and why. An estimate is labelled and never enters a main figure.
3. **The brand sees its own truth and nothing internal.** Its money is always shown, built from the allowlist.
4. **Fixed rules over cleverness.** The attention list does not change when someone switches the period.
5. **Real enough to use.** Both views should hold up in daily use, not only in a demo.
