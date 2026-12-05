# Design

## Context

See `proposal.md` (Why, What Changes) for the motivation and scope.

**Source.** The source is one workbook, `weekly-and-daily-reports.xlsx`, with nine tabs: Brands; one internal and one brand weekly tab per brand; and daily-by-campaign tabs for Nordwell and Lumera only. It contains no formulas: every value was typed in by hand.

**Dates.** The weeks run Monday to Sunday: week 37 starts 7 Sep 2026, and week 49 is 30 Nov to 6 Dec. The data ends Wednesday 2 Dec, and "today" is Thursday 3 Dec. The daily tabs cover 26 Oct to 2 Dec.

**Agreed facts.** The workbook was checked cell by cell. These facts are agreed:

- The management fee is 15% of spend in every row.
- Each week's balance equals the previous balance + top-up − spend − fee, in every row except Nordwell week 47.
- Where both exist, the daily tabs add up to the weekly rows, except where stated in Decision 2.

**Brand situations on 3 Dec.** All figures use the last 4 weeks.

| Brand | Target | Cost per new customer | Balance | Days of budget left |
|---|---|---|---|---|
| Nordwell | $45 | $31.86 | $23,168.28 | ~24 (runs out ~Sat 26 Dec) |
| Lumera Skin | $55 | $52.86 | $2,370.49 | ~3.2 (runs out Sat 5 Dec) |
| Peak & Pine | $40 | $61.35 | −$4,477.00 | none; the debt grows ~$1,155/day |

## Goals / Non-Goals

**Goals:**

- Every number on screen can be traced back to cells in the source file, and every number that differs from what the source said is explained.
- One dataset serves both views. A brand page is built on the server from an allowlist of fields, so internal data never reaches a brand's browser.
- The admin morning view answers "what needs attention today" with fixed, explainable rules that don't change when someone switches the period.

**Non-Goals:**

- Editing data in the app, or uploading new workbooks. The dataset is fixed for this change.
- Settings per brand or per user.
- Forecasting beyond the simple days-of-budget-left figure. The one labelled estimate (Lumera week 45) is the only exception.

## Decisions

### 1. One cleaned dataset; the brand tabs are not a source

```
weekly-and-daily-reports.xlsx (never modified)
          |
          v
  clean + reconcile  ------------------>  data-issues log
  daily > internal weekly > brand weekly   (issue, evidence, fix,
          |                                 affects brand? y/n)
          v
  cleaned dataset in Postgres: brands, weeks,
  daily-by-campaign, ledger (top-up, spend, fee, balance)
          |                         |
          v                         v
  admin projection           brand projection (server side)
  every field                one brand, allowlisted fields only
```

When sources disagree, the daily tab wins over the internal weekly tab, which wins over the brand weekly tab. The balance is rebuilt as a ledger, and after the fixes it must equal the balance in the sheet for every week.

- *Alternative considered:* build the brand view from the brand tabs. **Rejected,** because those tabs already gave Nordwell stale week-44 numbers. A filtered copy of the same data can't drift that way.

### 2. A fix for each source error, with the evidence

| # | Issue | Evidence | Fix | Changes what the brand was told? |
|---|---|---|---|---|
| 1 | Nordwell week 44 appears twice (internal rows 8 and 9; same dates, spend and balance; different results) | Daily rows 96–116 match row 8 on all 7 measures. The brand tab copied row 9. | Keep row 8: 198 new customers, revenue $15,003.25 | Yes: the brand tab said 189 new customers and $14,328.10 revenue |
| 2 | Nordwell week 47 is missing Sunday 22 Nov | The balance check is off by $1,060.09, which is $921.82 × 1.15. Daily rows 33–35 (Sunday) equal the gap on all 7 measures. | Rebuild the week from daily data: spend $6,117.14, fee $917.57, new customers 197, revenue $15,733.23 | Yes: the brand tab said spend $5,195.32 and 167 new customers. The balance already included Sunday. |
| 3 | Lumera weeks 39 and 41: internal spend typed as text ("$4,667.65", "$4,450.55"), so CPM and CPA are blank | The internal total leaves out $9,118.20 ($44,907.46 instead of $54,025.66) | Read the text as numbers and recalculate | No: the brand tab was correct |
| 4 | Peak's dates are text in month/day/year format ("09/07/2026") | A day/month reader would read the wrong date without raising an error | Read the dates explicitly as month/day/year | No |
| 5 | Total rows average the weekly ratios instead of dividing totals | Nordwell brand total shows $35.95 per new customer | Ignore all total rows and compute from sums. Nordwell since start becomes $32.51 after fixes 1 and 2 | Yes: shown correctly in the brand view, without a "corrected" mark (it's a method fix, not a restated week) |
| 6 | Week 49 is partial (Mon–Wed) | Weekly agency costs are booked in full, but the fee covers 3 days | Label it "3 days so far"; leave it out of profit figures | No |
| 7 | Lumera week 45: 137 Meta purchases but 0 orders, customers and revenue, in both the weekly and daily tabs | The internal comment notes a checkout page change that week | See Decision 8 | Shown with a reason |
| 8 | Peak has no daily tab | — | No campaign breakdown for Peak; both views say why | — |
| 9 | Internal "Our profit" total counts Nordwell week 44 twice | $5,793.84 in the sheet | Recompute from the fixed rows: $5,358.52 since start | Internal only |

Each row becomes an entry in the data-issues log. The admin view shows the full log. The brand view shows only notes on that brand's own restated weeks.

### 3. Metric definitions (shared by both views)

- **Cost per new customer** = total spend ÷ total new customers over the selected period. Weeks with a tracking gap are left out of both totals. Ratios are never averaged.
- **Spend plus fee** = spend × 1.15. This is what leaves the brand's balance.
- **Days of budget left** = balance ÷ (average daily spend plus fee over the last 7 days of data). Peak has no daily data, so its last 7 days are built from weekly rows, split evenly by day. A balance at or below zero means "on credit". In that case the app shows the daily growth of the debt instead.
- **Profit per week (internal)** = the average of (fee − agency costs) over the last 4 **full** weeks (45–48).
  - Results: Nordwell $556, Lumera $179, Peak $639.
  - The fixed week 47 fee is used for Nordwell.
- **Spend per week (on the cards)** = the last full week.
- **Period switch:** *This week so far / Last week / Last 4 weeks / Since start*. The default is Last 4 weeks, which covers weeks 46–49, including the current partial week. The switch changes the cards, charts and tables. Daily data appears only in the campaign drill-down.
  - *Alternatives considered:* a period fixed to the last full week, which flips Lumera to $56.05, over its target; and the current week alone, which rests on 3 days of data.
  - *Calendar months were rejected:* weeks cross month boundaries, and Peak has no daily data to split them.

### 4. Needs-attention rules

The rules always use the Last 4 weeks window, whatever the switch shows, so the flags can't change with the period.

| Level | Rule | Result on 3 Dec |
|---|---|---|
| Critical | Balance at or below $0 | Peak: −$4,477; top-up requested 12 Nov, no answer after 21 days |
| Critical | Cost per new customer more than 20% over target | Peak: $61 vs $40, rising every full week since 9 Nov |
| Urgent | Under 7 days of budget left | Lumera: ~3 days, runs out Sat 5 Dec |
| Review | A campaign above 1.5× the brand target, or returning less than $1 of revenue per $1 of spend | Nordwell "Prospecting \| Video": $86 per new customer, $0.69 per $1 (weeks 46–49; the same over all daily data). Campaign figures leave out untracked weeks, or Lumera's Broad campaign would show $69.67 instead of $56.66 |
| Opportunity | Cost per new customer under 80% of target with 14+ days of budget left | Nordwell: $32 vs $45 with 24 days left; ask the brand about a bigger budget |
| Data | A week with Meta purchases but zero orders, plus the count of corrections | Lumera week of 2 Nov; corrections from Decision 2 |

Lumera ($52.86 vs $55) gets no cost flag. That's intended; its weekly chart still shows it sitting close to target.

- *Alternative considered:* a "watch" level for brands within 5% of target. **Rejected** as noise for a one-minute morning check.

### 5. The Peak recommendation contradicts the internal note

The admin item for Peak recommends:

- stopping the spend increases, and
- pulling back toward about $3.5k a week until the top-up arrives.

The reasoning, from weeks 37–39: when spend was under $3,500 a week, cost per new customer was $35–41. By week 48, spend had reached $6,802 a week and cost per new customer $64.

The management note ("scale to hit the monthly spend goal") is shown beside the recommendation, so the conflict is visible. The dashboard advises; management decides.

- *Alternatives considered:*
  - **Facts only:** reads as avoiding the obvious conclusion.
  - **Following the note:** favours the agency's fee over the brand's target.

### 6. One fixed brand view; money is always shown

Every brand sees the same set of fields, and the view has no settings. Peak sees its −$4,477 balance with a neutral banner: "Your balance is −$4,477. Spend has passed your last top-up. Top up to cover it and keep campaigns running."

The balance is the brand's own prepaid money, and Peak's current brand tab already shows it. Hiding it would also undercut the agency's own top-up request. The internal note itself is never shown.

- *Alternatives considered:*
  - A per-brand switch able to hide the balance. **Rejected:** it allows hiding a debt.
  - Showing $0 as "used up". **Rejected:** it tells the brand less than its spreadsheet does today.
  - Per-brand settings with the money fields locked visible. **Deferred.**

### 7. "Corrected" marks on restated weeks

Weeks whose numbers differ from what the brand was sent show the corrected values, the original values, and one plain sentence of explanation. Example for Nordwell week 47:

```
Week of 16 Nov                         Corrected
  Spend           $6,117   (report said $5,195)
  New customers      197   (report said 167)
  Sunday 22 Nov was left out of this week's report.
  Your balance already included it.
```

The same pattern covers Nordwell week 44 (198 new customers; the report said 189). Without the mark, the week 47 spend rises by $922 compared with the report the brand already has, with no explanation.

- *Alternative considered:* correcting silently. **Rejected,** because it costs the brand's trust.

### 8. Lumera week 45: not tracked, shown with an estimate, never counted

**Both views:**

- **The week's results.** The week is marked "not tracked" with its reason: orders weren't recorded after the checkout page change.
- **The chart.** A dashed bar shows a labelled estimate. In Lumera's tracked weeks, there were 0.677 new customers per Meta purchase. Applied to 137 Meta purchases, that gives about 93 new customers, or about $49 per new customer.
- **The money.** Spend still counts toward spend, fee and balance.

**The main figure always excludes the week.** Where the selected period includes it, the estimate appears as a second figure beside the main one:

| Lumera, since start | Value |
|---|---|
| Main figure, without week 45 | $53.08 |
| Second figure, with the estimate | $52.72 |
| Counting the week as zero customers | $57.97 |

The admin data-issues log explains why the third figure is wrong: it would wrongly put Lumera over its target.

The default Last 4 weeks window doesn't include week 45.

- *Alternatives considered:*
  - **"Not tracked" with no estimate:** loses the evidence that the campaigns kept working.
  - **Counting the estimate in the totals:** puts a guess inside numbers the brand reads as fact.

### 9. What the brand page is allowed to receive

**Allowed:**

- The brand's name and its own target.
- From the weekly rows: week dates, top-up, balance, spend, impressions, link clicks, CPM, CTR, Meta purchases, orders, new customers, revenue, CPA (all orders), CPA (new customers), average order value, and management fee.
- Notes on its own corrected weeks.
- The week 45 estimate (Lumera only).
- The budget banner.

**Never sent:**

- Agency costs and profit.
- Internal comments and Brands-tab notes.
- Payment behaviour.
- Admin flags and recommendations.
- The account manager. This is deferred, not secret.
- Other brands' data.

The brand page is built on the server from this allowlist, not by removing fields from the full record. Adding a field to the internal data therefore never exposes it by accident.

**Deferred brand sections:** campaign breakdown, notes from the agency, a top-up history section, and account manager contact. The weekly table still shows the "Top-up received" column.

### 10. Admin brand cards

Each card shows:

- a status badge;
- cost per new customer (last 4 weeks) against target, with a trend and this week's figure in small print;
- balance and days of budget left (or "on credit" with daily debt growth);
- spend per week, with the change since start;
- profit per week over the last 4 full weeks.

The mockup's lifetime profit was replaced. Nordwell's $5.8k came from the broken total row, and any period that includes week 49 shows a loss that isn't real.

### 11. Stack: Next.js on Vercel

The app is built with Next.js (TypeScript throughout) and hosted on Vercel.

- *Alternative considered:* Streamlit. **Rejected:** a weaker admin/brand split and less control over presentation.
- *Ruled out:* a static single-page app that ships all the data to the browser, because brands could read internal notes in their browser's developer tools.

### 12. Login and sessions

**Accounts.** There are four accounts: `admin`, `nordwell`, `lumera` and `peak`.

- They live in a `users` table: role (`admin` or `brand`), the brand id for brand accounts, and a password hash.
- The seed script sets the passwords from environment variables, so no password is ever committed.
- Reviewers get the credentials in the submission write-up.

**Sessions.** After sign-in, the server issues a signed token (JWT) holding the user id, role, brand id and an expiry of 7 days.

- It's stored in an HTTP-only, Secure, SameSite=Lax cookie. The signing secret is an environment variable.
- The token is verified on every request without a database call.
- **Accepted trade-off:** a token can't be revoked before it expires. Rotating the signing secret signs everyone out.

*Alternatives considered:*

- **Secret link per brand.** Links can be forwarded and can't be revoked.
- **Hosted auth provider (Clerk / Auth.js).** About 2 hours of setup, an outside dependency, and accounts must be created for reviewers.
- **Session table in Postgres.** Sessions could be revoked, at the cost of a database query on every page.

### 13. Database: hosted Postgres (Neon) with Drizzle

**Hosting and access.** Postgres runs on Neon, provisioned through the Vercel Marketplace. Drizzle provides the schema, the queries and the migrations.

**Tables:**

| Table | Contents |
|---|---|
| `users` | Accounts (Decision 12) |
| `brands` | Name, target, fee rate, account manager, internal notes (admin only) |
| `weeks` | All weekly columns, including the internal agency costs and internal comment |
| `daily` | Date, campaign and the daily measures |
| `data_issues` | Issue, evidence, fix, whether the brand sees it, and the original values shown in a "corrected" mark |

**How data gets in.** Only the TypeScript clean/seed script writes data. It reads the workbook from `data/`, where git ignores it (see Decision 15 for how CI gets it), applies the fixes from Decision 2, and upserts rows, so running it twice gives the same result. The seed grows in two steps: from the start it reads the Brands tab and creates the brands and the four accounts, so sign-in works before the weekly data is loaded (see the build order under Risks); the weekly, daily and data-issue load is added later. Every environment that seeds therefore needs the workbook from the first deploy on.

**Why a database when the data is fixed:** it gives the accounts a real home now, and it's the store that future writes (uploads, settings, notes) will need.

*Alternatives considered:*

- **A JSON file read by the server.** Simplest, with nothing to run. Passed over in favour of a real store.
- **SQLite.** Its native module is awkward on Vercel, with no gain at about 270 rows.

### 14. Backend: server components, two access gates

Pages are server components that call a server-only data layer. This change has no public API routes.

**Layers**, from the bottom up:

1. Database queries (Drizzle).
2. Metrics and alerts: plain functions with no database access, so they're easy to test.
3. Projections: the admin view, and the brand view built from the allowlist (Decision 9).
4. Pages.

Data-layer modules are marked server-only, so browser code can't import them. Client components (charts, the period switch) receive only the projected types.

```
request --> middleware ......... no valid token --> /login        gate 1
        --> page (server)
        --> requireAdmin / requireBrand(session, id) --> 403      gate 2
        --> query --> metrics, alerts --> projection
        --> client components get the projected data only
```

**Why gate 2 always runs:** access is never trusted to middleware alone. CVE-2025-29927 showed that a crafted request could skip Next.js middleware entirely.

**No shared caching:** pages that read the session are rendered fresh for each request, so no cached page is ever shared between users.

- *Alternative considered:* REST API routes that the pages fetch. **Rejected** for this change: more code, and a second door to guard for every page. They can be added later for uploads or other clients.

### 15. CI/CD: changes go through staging, and tests gate every deploy

The code lives in a GitHub repository with two long-lived branches:

- **`main`** is production.
- **`staging`** is a shared test environment, one step before production.

Work happens on short-lived feature branches cut from `staging`. A change reaches production only along this path:

```
feature branch --PR--> staging --PR--> main
      |                   |               |
   checks,            checks,          checks,
   preview deploy     staging deploy   production deploy
   (own database      (persistent      (production
    branch)            staging          database)
                       database,
                       fixed link)
```

**Branch rules:**

- `main` and `staging` are protected: no direct pushes, and a pull request can merge only after the check job passes.
- An extra check fails any pull request into `main` whose source branch isn't `staging`.
- Pull requests merge with a merge commit, so `staging` and `main` keep a shared history.
- No approvals are required: there is one developer, and GitHub doesn't let authors approve their own pull requests.
- `staging` is the repository's default branch, so new pull requests target it.

**The check job.** On every push and pull request, GitHub Actions runs these steps:

1. Install dependencies.
2. Typecheck.
3. Lint.
4. Unit tests (Vitest).
5. Start a throwaway Postgres service container.
6. Run the migrations and the seed against it. The workbook isn't in the repo (see "The workbook" below), so the job first decodes it from its secret into `data/`.
7. Build the app.
8. End-to-end tests (Playwright) against that build.

**Deploys.** If the checks pass, what happens next depends on the branch:

- **`main`:** run the Drizzle migrations and the seed against the production database, then deploy to Vercel production with the Vercel CLI.
- **`staging`:** run the migrations and the seed against a persistent Neon `staging` branch, deploy a Vercel preview pointing at it, and move a fixed staging link (for example `agency-reporting-dashboard-staging.vercel.app`) to that deploy.
- **A feature branch:** create a Neon branch from `staging`, migrate and seed it, then deploy a Vercel preview pointing at it. The Neon branch is deleted when the Git branch is. A feature branch's migrations therefore never touch staging or production.

Vercel's automatic Git deploys are turned off, so no deploy can skip the tests.

**Secrets** live in GitHub and Vercel secrets and are never committed: the production and staging database URLs, the session signing secret, the account passwords, the Vercel token, the Neon API key and the workbook.

**The workbook stays out of the repo.** The repository is public, and the workbook holds internal notes such as "Do not mention to the brand that we keep spending on credit."

- Locally it sits in `data/`, which git ignores.
- In CI it is stored as the base64 secret `WORKBOOK_XLSX_B64`. The file is 34.8 KB, which fits under the 48 KB secret limit once encoded.
- Every job that seeds first decodes the secret into `data/` and checks the file's SHA-256 against the expected value.

**No Docker images.** Docker is used only for the Postgres container in CI.

*Alternatives considered:*

- **Commit the workbook.** Simplest, but it publishes the data and the internal notes.
- **Make the repository private.** On a free GitHub plan the branch ruleset is no longer enforced on private repositories, and reviewers would need to be added to see the code.
- **`main` only, with a preview per branch** (the earlier plan). Fewer moving parts, but no shared, stable place to check a release before it reaches production.
- **Vercel custom environments for staging.** They need a paid Vercel plan; a preview deploy behind a fixed link does the same job here.
- **Vercel auto-deploy, with tests reported alongside.** A failing test wouldn't block a deploy.
- **A Docker image on a container host (Render, Fly.io).** About 1-2 extra hours, and it gives up Vercel's built-in Next.js support.

### 16. Tests

The expected values come from the workbook figures already checked in Decisions 2, 3, 4 and 8.

**Data checks (Vitest)**, on the clean script's output:

- Every week: balance = previous balance + top-up − spend − fee.
- The fee is 15% everywhere.
- Nordwell week 44 has 198 new customers.
- Nordwell week 47 spend is $6,117.14.
- Lumera weeks 39 and 41 spend are numbers.
- Peak week 37 starts on 7 Sep 2026.

**Metric and alert values (Vitest):**

- Nordwell, last 4 weeks: $31.86 per new customer.
- Lumera, since start: $53.08, or $52.72 with the estimate.
- Lumera: about 3.2 days of budget left.
- Profit per week: $556, $179 and $639.
- The needs-attention list for 3 Dec matches Decision 4 exactly.

**Brand isolation (Vitest)**, for every brand:

- The brand projection contains only allowlisted fields.
- It contains no other brand's id or name.
- Its serialized form contains no internal strings: "Do not mention", "slow to pay", agency costs, profit.

**End-to-end (Playwright):**

- Each account can sign in.
- A brand account gets 403 on another brand's page and on `/admin`.
- A signed-out visitor is sent to `/login`.
- Peak's page source contains no internal note.
- Signing in as two different brands in a row never shows the first brand's page.

### 17. UI kit and charts

The UI uses:

- **Tailwind CSS** for styling. The look follows `DESIGN.md`: a visual direction chosen with the user through Impeccable (group 9). It replaces the first build's dark theme, which followed the mockup. Screens are designed for desktop; phones are out of scope.
- **shadcn/ui** components, copied into the repo so the project owns them: cards, badges, table, a segmented control for the period switch, and the login form.
- **Recharts** for charts. A reference line draws the target, and a custom bar shape draws the dashed estimate bar.

The restyle changes how things look, never what they say. Every figure, label, mark, badge level and the dashed "estimate" bar keep the wording and behaviour the specs give them.

Two links come with the restyle, adding no new wording. Each needs-attention item opens its brand's detail on the selected period, and the data item opens the data-issues page. An admin reading a brand's report gets the "← Admin overview" link the detail page already has; a brand account never sees it.

The 9.6 review adds one approved change to what the overview shows: where a brand's items sit together, its note shows once, beside the last of them (attention-alerts spec).

*Alternatives considered:*

- **Tremor.** Fastest to a dashboard look, but custom marks fight its presets.
- **Hand-made SVG charts.** Total control, but axes, tooltips and resizing are all manual work.
- **Polishing the dark theme in place.** Rejected, because a new look is wanted, and a redesign treats the old one as evidence, not as a base.

## Risks / Trade-offs

- **The estimate is read as fact** → dashed bar, "estimate" label, excluded from all main figures, and the method stated in one sentence.
- **The Peak recommendation contradicts management** → show the management note beside it. The dashboard recommends; people decide.
- **The brand compares corrected weeks with old reports** → "corrected" mark with the original values and the reason. For week 47 the results rise too, so cost per new customer stays about $31.
- **Internal data leaks to a brand** → server-side allowlist projection. Check by inspecting what a brand page actually receives, not only what it displays.
- **The 4-week window lags fast change** (Peak is at $70 this week vs $61 over 4 weeks) → show this week's figure and the trend direction beside the 4-week figure.
- **Cleaning rules fitted to this one file** → each fix is triggered by the condition it detects (duplicate week, failed balance check, text-typed number, purchases with zero orders) and logged. A new file would surface new problems as data issues rather than hide them.
- **Partial-week artefacts** (Lumera profit −$226.96, Nordwell −$21.14 in week 49) → profit uses full weeks only; week 49 is always labelled partial.
- **Lumera sits just under target** ($52.86 vs $55; last full week $56.05) and gets no flag → its chart against target makes the closeness visible.
- **This stack is bigger than the brief's 3-4 hour core** (estimated 8-10 hours with AI help) → build in this order: first an empty app deployed through the full pipeline with login working, then the data, then the screens. There is always a working link to submit.
- **The restyle changes what a figure says** → it touches presentation, the two links and the one approved note rule only: projections, wording and the existing tests stay as they are. Every existing end-to-end test passes with its expected values unchanged, new tests cover the links, and screenshots of both views are checked at desktop size.
- **Neon pauses an idle free-tier database,** so the first request after a pause is slower → acceptable; open the app shortly before recording and before sending the link.
- **A cached page is shown to the wrong user** → pages that read the session are rendered per request, and an end-to-end test signs in as two brands in a row.
- **Secrets leak** → secrets live only in GitHub and Vercel; passwords are stored as hashes; the seed reads passwords from the environment.
- **A session token can't be revoked before it expires** → 7-day expiry. Rotating the signing secret signs everyone out.
- **`staging` and `main` drift apart** → `main` only takes merges from `staging`, enforced by a check, and both use merge commits.
- **Staging adds setup before the first working link** → it reuses the preview deploy path with a fixed link and one persistent database branch. The build order is unchanged: the production deploy comes first.

## Migration Plan

There are no existing users or data. Drizzle migrations create the schema, and the repeatable seed script loads the data. The source workbook is read and never modified. Deploys only go through the pipeline in Decision 15, and a release reaches production only by merging `staging` into `main`. Rolling back means promoting the previous Vercel deployment; this change's migrations only create tables, so the previous version still runs against them.
