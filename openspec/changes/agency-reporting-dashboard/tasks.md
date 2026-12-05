# Tasks

Tasks marked **(needs you)** need an account action, a repository setting, a choice of secret, or a sign-in that the user must do or approve.

Work on one feature branch per group, cut from `staging`. Commit after each task, then land the group through a pull request into `staging` and stop for review (`CLAUDE.md`; design Decision 15). Releases reach `main` only from `staging`.

## 1. Project skeleton

- [x] 1.1 Scaffold a Next.js app with TypeScript, the App Router, Tailwind, ESLint and a `src/` directory in the repo root, laid out by the layer table in `CLAUDE.md`, using npm and a current Next.js release (not affected by CVE-2025-29927); verify `npm run build` succeeds and `npm run dev` serves the start page
- [x] 1.2 Initialise shadcn/ui and add card, badge, table, button, input, label and toggle-group; verify the components exist under `src/components/ui` and the build still passes
- [x] 1.3 Add Vitest and Playwright with npm scripts `typecheck`, `lint`, `test` and `test:e2e`, each with one placeholder test; verify all four scripts pass locally
- [x] 1.4 Configure ESLint to enforce the size and type limits in `CLAUDE.md`: `max-lines-per-function` 40 in `.ts` and 120 in `.tsx`, and `max-lines` 300, both skipping blank lines and comments; `max-params` 3; `max-depth` 2; `react/jsx-max-depth` 4; `no-nested-ternary`; and `@typescript-eslint/no-explicit-any` and `@typescript-eslint/no-non-null-assertion` as errors. Test files skip the two line limits, and `src/components/ui/` skips all size rules. Verify that a deliberately oversized function makes `npm run lint` fail, then remove it
- [x] 1.5 Copy `weekly-and-daily-reports.xlsx` into `data/`, git-ignore it, and record its SHA-256 in `data/README.md` together with how to get the file; add `.env.example` listing `DATABASE_URL`, `SESSION_SECRET` and the four account passwords; verify the copy's SHA-256 equals the original's and `git status` lists neither the workbook nor any `.env` file

## 2. Database, accounts and sign-in

- [x] 2.1 Define the Drizzle schema (`users`, `brands`, `weeks`, `daily`, `data_issues`) using the node-postgres driver, and generate the first migration; verify the migration creates the five tables in a development database
- [x] 2.2 Write the first seed step: read only the workbook's Brands tab with exceljs and upsert the three brands by slug (name, target, fee rate, account manager, internal notes; whether daily data exists, from the tab list), then the four accounts with passwords hashed with Node's scrypt from environment variables, upserted by account name; verify with Vitest that the brand rows match the Brands tab (targets $45, $55 and $40, fee rate 15%), that stored passwords are not the plain passwords, and that running the seed twice leaves three brands and four accounts
- [x] 2.3 Write the session module: issue and verify a signed token holding user id, role, brand id and a 7-day expiry, set as an HTTP-only, Secure, SameSite=Lax cookie; verify with Vitest that an altered token, an 8-day-old token and a token signed with a different secret are all rejected
- [x] 2.4 Build the sign-in page and sign-out action: one generic "Wrong account name or password" message, admin lands on `/admin`, a brand lands on `/brand/<its slug>`; verify with Playwright that all four accounts sign in and land correctly, and that a wrong password and an unknown account show the same message
- [x] 2.5 Add gate 1 (middleware sends visitors without a valid session to `/login`) and gate 2 (`requireAdmin` and `requireBrand(session, slug)` in every data read, answering 403), with placeholder `/admin` and `/brand/[slug]` pages rendered per request and sent with `Cache-Control: private, no-store`; verify with Playwright that a signed-out visitor is redirected, `nordwell` gets 403 on `/brand/peak`, `lumera` gets 403 on `/admin` and the admin opens `/brand/peak`, and with Vitest that `requireBrand` refuses another brand's slug when called directly
- [x] 2.6 Verify with Playwright that signing in as `nordwell`, signing out and signing in as `peak` on the same browser shows only Peak's page, with no Nordwell name in any response

## 3. Pipeline, staging and first deploy

- [x] 3.1 **(needs you)** Create the Vercel project for this repo with Git auto-deploys turned off in `vercel.json`, add Neon through the Vercel Marketplace, and create a persistent Neon `staging` branch; verify `vercel env ls` shows a production database URL and the Neon console lists the `staging` branch
- [x] 3.2 **(needs you)** Choose the session secret and four account passwords, and store them with the production and staging database URLs, the Vercel token, org and project ids, the Neon API key and project id, and the workbook as base64 (`WORKBOOK_XLSX_B64`) as GitHub secrets and Vercel environment variables; verify `gh secret list` and `vercel env ls` show every name and no value is in the repo
- [x] 3.3 Write the GitHub Actions check job, run on every push and pull request: install, typecheck, lint, Vitest, a Postgres service container, decode the workbook from `WORKBOOK_XLSX_B64` into `data/` and check its SHA-256 (a shared step that every seeding job reuses), migrate and seed, build, and Playwright against that build; verify a push to a feature branch runs the job green
- [x] 3.4 Add the production job, run only on `main` after the check job passes: migrate and seed the production database, then build and deploy with the Vercel CLI; verify the live link shows the sign-in page and the admin account can sign in
- [x] 3.5 Add the staging job, run only on `staging` after the check job passes: migrate and seed the Neon `staging` branch, deploy a Vercel preview pointing at it, and move the fixed staging link to that deploy; verify that merging a pull request into `staging` updates the staging link
- [x] 3.6 Add the feature-branch preview job: create a Neon branch from `staging`, migrate and seed it, and deploy a Vercel preview pointing at it; delete the Neon branch when its Git branch is deleted; verify a feature-branch push produces a preview link backed by its own Neon branch
- [x] 3.7 Add a check that fails any pull request into `main` whose source branch is not `staging`; verify a pull request from a feature branch into `main` fails it
- [x] 3.8 **(needs you)** Add the check job (both branches) as a required status check to the existing "Protect main and staging" ruleset, and the source-branch check (`main` only) to a second ruleset that targets `main` alone, since a ruleset applies its rules to every branch it targets; verify `gh api repos/danielml1003/agency-reporting-dashboard/rules/branches/main` lists both checks as required. (Already in place since 4 Dec: `staging` is the default branch, and the ruleset requires a pull request, allows merge commits only, and blocks force-pushes and deletion on both branches, for admins too.)
- [x] 3.9 Verify that a failing test blocks deploys: open a pull request into `staging` with one deliberately failing test, confirm it cannot merge and no deploy job ran, then close it
- [x] 3.10 Write the README's setup section (environment variables, local run, migrate and seed, the feature → `staging` → `main` flow, and how to roll back by promoting the previous deployment); verify the documented local commands run as written on a clean clone

## 4. Workbook load and cleaning

- [x] 4.1 Write the workbook reader with exceljs: read all nine tabs into typed raw rows without converting values, reusing the Brands-tab reading from 2.2; verify with Vitest the row count of each tab, that Lumera weeks 39 and 41 internal spend arrive as text, and that Peak's dates arrive as text
- [x] 4.2 Write the value parsers: currency text to number, month/day/year text to date, and spreadsheet date numbers to date; verify with Vitest that "$4,667.65" gives 4667.65 and "09/07/2026" gives 7 Sep 2026
- [x] 4.3 Write the cleaning step with condition-triggered fixes and a log entry for each: duplicate weeks resolved against daily data (fail if none match), weeks rebuilt from daily data when their row falls short, total rows ignored, partial week marked, untracked weeks marked, brands without daily data recorded, and the profit total's double count; verify with Vitest that Nordwell week 44 has 198 new customers and $15,003.25 revenue, week 47 has spend $6,117.14, fee $917.57, 197 new customers and $15,733.23 revenue, Lumera's total spend is $54,025.66, Peak week 37 starts 7 Sep 2026, week 49 is partial with 3 days, Lumera week 45 is not tracked, and the log has exactly the nine entries from the spec, with the brand's original values on weeks 44 and 47
- [x] 4.4 Write the ledger check: every week's balance equals the previous balance plus top-up minus spend and fee, and the fee is 15% of spend, else the load fails naming the brand and week; verify with Vitest that the cleaned data passes and that fixtures with a broken balance, or a duplicate week matching no daily data, fail with the brand and week named
- [x] 4.5 Write the seed command, extending the 2.2 seed, that runs reader, cleaning and ledger check, then upserts brands, weeks, daily rows, data issues and accounts in one transaction; verify that running it twice against the test database gives identical row counts and values, and that the workbook's SHA-256 is unchanged afterwards
- [x] 4.6 Add a README section listing the nine data issues and the fix for each; verify it matches the seeded `data_issues` rows

## 5. Metrics and alerts

- [x] 5.1 Write the period windows and cost per new customer from totals, leaving out untracked weeks; verify with Vitest Nordwell $31.86 (last 4 weeks) and $32.51 (since start), Lumera $53.08 since start (never $57.97) and $56.05 for last week
- [x] 5.2 Write spend plus fee, days of budget left with the run-out date, and on-credit debt growth, splitting weekly rows by day for brands without daily data; verify with Vitest Nordwell week 47 spend plus fee $7,034.71, Lumera about 3.2 days and Saturday 5 Dec, Nordwell about 24 days and Saturday 26 Dec, and Peak on credit at about $1,155 a day
- [x] 5.3 Write profit per week over weeks 45 to 48, spend per week with change since start, and the trend against the previous period; verify with Vitest profit of $556, $179 and $639, no profit figure using week 49, Peak at $6,802 a week up 130%, and Peak's trend up
- [x] 5.4 Write the untracked-week estimate and the second figure; verify with Vitest a ratio of about 0.677, about 93 new customers and about $49 for Lumera week 45, and $52.72 since start with the estimate
- [x] 5.5 Write campaign results over the selected period, limited to daily data and leaving out untracked days; verify with Vitest Nordwell "Prospecting | Video" at about $86 and $0.69 per $1 over weeks 46 to 49, and Lumera "Prospecting | Broad" at about $56.66, not $69.67, over all daily data
- [x] 5.6 Write the attention rules, suggestions and ranking; verify with Vitest that the 3 Dec list is exactly the seven items from the spec in order, that it is the same whatever period is passed, that Lumera gets no cost item, that a brand on credit gets no urgent item, and that the Peak cost item suggests about $3,500 a week with the management note beside it

## 6. Admin overview

- [x] 6.1 Build the server-only admin projection and the `/admin` page: the needs-attention list first, and a period switch kept in the URL that defaults to Last 4 weeks; verify with Playwright that the list is the first content and starts with Peak's two critical items
- [x] 6.2 Build the brand cards: status badge, cost per new customer against target with trend and this week's figure, balance with days left or on credit, spend per week with change, profit per week, and a link to the brand's own report; verify with Playwright Nordwell's $31.86 and $556, Peak's on-credit line and $6,802 up 130%, badges critical, urgent and review, and that Since start shows Nordwell at $32.51 while the list and profit stay the same
- [x] 6.3 Build the shared weekly chart (target reference line, dashed estimate bar) and the admin brand detail page with the full weekly table, internal notes, corrected marks and the "3 days so far" label; verify with Playwright that Peak's detail shows agency costs and the Brands-tab note, Nordwell weeks 44 and 47 are marked corrected, and Lumera week 45 shows "not tracked" with an estimate bar
- [x] 6.4 Add the campaign breakdown to the brand detail, with the no-daily-data message for Peak and the "daily data starts 26 Oct" note on Since start; verify with Playwright that Nordwell's "Prospecting | Video" is marked for review and Peak shows the message
- [x] 6.5 Build the data-issues page from the `data_issues` table; verify with Playwright nine entries, the Lumera entry explaining the $57.97 figure, and the profit entry showing $5,793.84 and $5,358.52

## 7. Brand report

- [x] 7.1 Build the server-only brand projection field by field from the allowlist; verify with Vitest, for every brand, that its keys are all on the allowlist, that it holds no other brand's id or name, that its serialized form contains none of "Do not mention", "monthly spend goal", "Slow to pay", "bigger budget" or any agency cost or profit value, and that a field added to the internal record does not appear in it
- [x] 7.2 Build the `/brand/[slug]` page: budget banner in its three states, period summary, weekly table with "Top-up received", and the shared chart against the brand's target; verify with Playwright Peak's exact banner text, Lumera's banner with Saturday 5 Dec, Nordwell's banner with about 24 days and no top-up request, and Nordwell's summary at $31.86
- [x] 7.3 Add corrected marks with the original values and the explanation sentence; verify with Playwright that Nordwell's week of 16 Nov shows $6,117 (report said $5,195), 197 (report said 167) and the Sunday 22 Nov sentence, that the week of 26 Oct shows 198 (report said 189), and that Lumera weeks 39 and 41 have no mark
- [x] 7.4 Add the untracked-week display: "not tracked" with its reason, the dashed estimate bar, and the second figure when the period includes it; verify with Playwright that Lumera's Since start shows $53.08 with "$52.72 including the week 45 estimate"
- [x] 7.5 Verify with Playwright that the raw responses for each brand page, including embedded page data, contain no internal strings, no other brand's name and no campaign figures

## 8. Live check and submission

- [ ] 8.1 Release through staging: merge the last group into `staging`, check the staging link, then open and merge the `staging` → `main` pull request; verify the pipeline deploys production, and on the live link sign in as each account and confirm the 3 Dec attention list, the three brand banners and the 403 on another brand's page
- [ ] 8.2 Write the one-page write-up (findings, what was built, what's next) from the data-issues log and the design decisions, with the live link and the four sign-ins; verify it fits on one page and every figure in it matches the live app
- [ ] 8.3 **(needs you)** After group 9's restyle is live, record the 3-5 minute English screen recording on the live link, opening the app shortly before to wake the database; verify the length and that it shows both views
- [ ] 8.4 Export the AI conversations for the submission; verify each file opens and covers planning through build

## 9. Restyle

Do this group before 8.3, because the recording shows the restyled app. It changes how the screens look, never what they say (design Decision 17). The check for each task is the existing test suite passing unchanged, plus screenshots; 9.3 and 9.5 also add the tests for the two links Decision 17 names.

- [x] 9.1 **(needs you)** Choose the new visual direction with Impeccable's redesign flow, starting from a critique of the current admin overview and brand report, and record it as Impeccable's direction contract (`DESIGN.md` is written in 9.6, from the finished build); verify you approve the direction, and that the contract covers the palette, the type, the spacing, and how the attention levels, the corrected mark and the estimate bar look
- [x] 9.2 Put the direction's tokens in place: colours, type and spacing in `globals.css`, with the shadcn/ui components restyled to match; verify typecheck, lint, the unit tests and every end-to-end test pass unchanged, and that screenshots of sign-in, the admin overview and a brand report show the new tokens with no layout breaks at desktop sizes
- [x] 9.3 Restyle the sign-in page and the admin overview: the attention list, with each item opening its brand's detail on the selected period and the data item opening the data-issues page (Decision 17), the brand cards and the period switch; verify every existing end-to-end test passes unchanged, a new Playwright test proves "An item opens its brand", the attention list is still the first content, and Impeccable's checks flag nothing in the changed files
- [ ] 9.4 Restyle the admin brand detail and data-issues pages, and the shared weekly table and chart; verify every end-to-end test passes unchanged, and that screenshots show Peak's detail, Nordwell's corrected weeks and Lumera's estimate bar in the new style
- [ ] 9.5 Restyle the brand report: the banner in its three states, the summary, the chart and the table, plus the "← Admin overview" link for an admin (Decision 17); verify every existing end-to-end test passes unchanged, including the raw-response leak checks, new Playwright tests prove the admin's link and that `peak` sees none, and take screenshots of all three brands' reports
- [ ] 9.6 Review the finished restyle with Impeccable's finish review, critique and audit on every page at desktop size, including contrast and keyboard focus, fix what they find, then have Impeccable's documenter write `DESIGN.md` from the finished build; verify the scores and the fixes, that `DESIGN.md` covers the palette, the type, the spacing, and how the attention levels, the corrected mark and the estimate bar look, and that typecheck, lint, unit and end-to-end tests pass
- [ ] 9.7 Release the restyle: merge group 9 into `staging`, check the staging link, then release `staging` to `main`; verify the live link shows the new style and passes 8.1's live check again

## Workflow follow-up

- Archive the change with `/opsx:archive` after the submission is sent.
