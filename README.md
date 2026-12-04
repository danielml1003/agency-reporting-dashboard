# Agency reporting dashboard

A reporting dashboard for a marketing agency, replacing its weekly and daily Excel reports. The agency signs in to an admin view; each brand (Nordwell, Lumera Skin, Peak & Pine) signs in to its own view and sees only its own figures. The data comes from the agency's workbook, which is read and never changed.

Built with Next.js, Postgres (Neon) and Drizzle, deployed to Vercel through GitHub Actions. The plan behind it is in [`openspec/changes/agency-reporting-dashboard/`](openspec/changes/agency-reporting-dashboard/).

## Setup

### What you need

- Node.js 24 and npm.
- A Postgres 17 server. The commands below run one in Docker, the same image CI uses.
- The workbook, `weekly-and-daily-reports.xlsx`. It is never committed: see [`data/README.md`](data/README.md) for how to get it and check it.

### Environment variables

The app, the migrations and the seed read these. Locally they go in `.env.local`, which git ignores; [`.env.example`](.env.example) lists them.

| Variable | What it is |
|---|---|
| `DATABASE_URL` | Postgres connection string. |
| `SESSION_SECRET` | Signs session tokens. At least 32 random characters; changing it signs everyone out. |
| `ADMIN_PASSWORD` | Password for the `admin` account. |
| `NORDWELL_PASSWORD` | Password for the `nordwell` account. |
| `LUMERA_PASSWORD` | Password for the `lumera` account. |
| `PEAK_PASSWORD` | Password for the `peak` account. |

The seed hashes the four passwords into the database; the app never reads them. In production, the running app gets `DATABASE_URL` and `SESSION_SECRET` from Vercel. The pipeline gets the database URLs, passwords and its own `SESSION_SECRET` from GitHub secrets (see [Deploy secrets](#deploy-secrets)).

### Run it locally

1. Install the dependencies:

   ```sh
   npm ci
   ```

2. Copy the workbook into `data/` and check it, as [`data/README.md`](data/README.md) describes.

3. Start Postgres. Pick any password for this local database:

   ```sh
   docker run -d --name agency-dashboard-postgres --restart unless-stopped \
     -e POSTGRES_USER=agency -e POSTGRES_PASSWORD=<choose-one> -e POSTGRES_DB=agency_dashboard \
     -p 127.0.0.1:5433:5432 postgres:17-alpine
   ```

4. Create `.env.local` from the example and fill it in:

   ```sh
   cp .env.example .env.local
   ```

   - `DATABASE_URL=postgres://agency:<choose-one>@127.0.0.1:5433/agency_dashboard`
   - `SESSION_SECRET`: make one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`
   - the four passwords: any values you like; you sign in with them.

5. Migrate and seed (next section), then start the dev server:

   ```sh
   npm run dev
   ```

   Open <http://localhost:3000> and sign in as `admin`, `nordwell`, `lumera` or `peak`.

### Migrate and seed

```sh
npm run db:migrate
npm run db:seed
```

`db:migrate` applies the Drizzle migrations in `src/server/db/migrations/`. `db:seed` reads the workbook, cleans it (see [Data issues](#data-issues)), checks the balance ledger, and loads the brands, weeks, daily rows, data issues and the four accounts in one transaction. Both read `.env.local`, and both can run again at any time: the seed updates existing rows instead of adding copies. The seed stops at the first failed check, for example a missing password or a missing workbook. It doesn't check the workbook's SHA-256: check that yourself as [`data/README.md`](data/README.md) describes (CI checks it before every seed).

After changing `src/server/db/schema.ts`, generate a migration with `npm run db:generate` and commit it.

### Checks

These are the checks CI runs, in the same order:

```sh
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
```

- `npm test` runs the Vitest unit tests. Database tests create their own database on the `DATABASE_URL` server and drop it afterwards, so the user in `DATABASE_URL` needs permission to create databases. The Docker database above has it.
- `npm run test:e2e` builds the app, starts it on port 3100 and runs the Playwright tests against it. It signs in with the passwords in `.env.local`, so seed first. `npx playwright install chromium` is needed once, to download the browser. On Linux, use `npx playwright install --with-deps chromium` to also install the system libraries it needs, as CI does.

## Data issues

The workbook has nine known source errors (design Decision 2). The seed never edits the workbook. Each fix in `src/ingest/cleaning/fixes/` detects its error from the data, corrects the cleaned dataset, and logs one row in the `data_issues` table with the evidence. The admin view shows that log. After all fixes, every week's balance must equal the previous balance plus top-up minus spend and fee, with the fee at the brand's rate of spend; otherwise the seed stops and names the brand and week.

| # | Issue | Weeks | Fix | Changes what the brand was told? |
|---|---|---|---|---|
| 1 | Nordwell week 44 appears twice in the internal tab | 44 | Keep row 8: 198 new customers and revenue $15,003.25. | Yes |
| 2 | Nordwell week 47 is missing Sunday 22 Nov | 47 | Rebuild the week from daily data: spend $6,117.14, fee $917.57, 197 new customers and revenue $15,733.23. | Yes |
| 3 | Lumera Skin weeks 39 and 41: internal money typed as text | 39, 41 | Read the text as numbers. Every total and ratio is computed from the cleaned weeks. | No |
| 4 | Peak & Pine Coffee's dates are text in month/day/year order | 37–49 | Read the dates explicitly as month/day/year. | No |
| 5 | Total rows average the weekly ratios instead of dividing totals | All | Ignore all total rows and compute every total from the cleaned weeks. | Yes |
| 6 | Week 49 is partial | 49 | Label it "3 days so far" and leave it out of profit figures. | No |
| 7 | Lumera Skin week 45 has Meta purchases but no orders | 45 | Mark the week not tracked. Its spend still counts toward spend, fee and balance; its results never enter a main figure, and a labelled estimate is shown beside it (Decision 8). | Yes |
| 8 | Peak & Pine Coffee has no daily tab | – | No campaign breakdown for Peak & Pine Coffee; both views say why. Its weeks can't be checked against daily data. | No |
| 9 | Nordwell's internal profit total counts week 44 twice | 44 | Recompute from the fixed weeks: $5,358.52 since start. | No (internal only) |

Where a fix changes a week the brand was already sent (weeks 44 and 47), the log keeps the brand's original values, and the brand view marks the week "Corrected" (Decision 7). A unit test (`src/ingest/readme-data-issues.test.ts`) fails if this table and the seeded log disagree.

## From a feature branch to production

Work happens on a feature branch cut from `staging`. A change reaches production only along this path (design Decision 15):

```
feature branch --pull request--> staging --pull request--> main
  preview deploy                 staging deploy            production deploy
  (its own database)             (staging database)        (production database)
```

- **Every push and pull request** runs the `check` job: typecheck, lint, unit tests, migrations and seed against a throwaway Postgres container, a build, and the end-to-end tests. No deploy runs unless it passes.
- **A push to a feature branch** creates the Neon database branch `preview/<git branch>` from `staging` on the first push and reuses it after that. The job migrates and seeds it, then deploys a Vercel preview that uses it. The preview's link is in the run's summary. Deleting the Git branch deletes the Neon branch (`.github/workflows/preview-cleanup.yml`).
- **Merging into `staging`** migrates and seeds the Neon `staging` branch, deploys a preview that uses it, and moves the fixed staging link, <https://agency-reporting-dashboard-staging.vercel.app>, to that deploy.
- **Merging `staging` into `main`** migrates and seeds the production database, then deploys to Vercel production.

`main` and `staging` take no direct pushes. A pull request merges with a merge commit, and only after `check` passes. A pull request into `main` must also pass `source-branch`, which fails unless the source is `staging`. Previews and the staging link sit behind Vercel's login.

Vercel's own Git deploys are turned off in `vercel.json`, so every deploy goes through the pipeline and its tests.

### Deploy secrets

The pipeline reads these GitHub Actions secrets:

| Secret | What it is |
|---|---|
| `PRODUCTION_DATABASE_URL` | The Neon `main` branch (production). |
| `STAGING_DATABASE_URL` | The Neon `staging` branch. |
| `SESSION_SECRET` | Session secret for staging and previews. Production has its own, in Vercel's production environment, so a session from a preview is never valid in production. |
| `ADMIN_PASSWORD`, `NORDWELL_PASSWORD`, `LUMERA_PASSWORD`, `PEAK_PASSWORD` | The account passwords the seed hashes. |
| `WORKBOOK_XLSX_B64` | The workbook, base64-encoded: `base64 -w 0 data/weekly-and-daily-reports.xlsx \| gh secret set WORKBOOK_XLSX_B64` |
| `VERCEL_TOKEN` | A Vercel access token **scoped to the team**. A token scoped to the project fails, because `vercel pull` also reads the team. |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | The ids in `.vercel/project.json` after `vercel link`. |
| `NEON_API_KEY` | A Neon API key for the project, used to create and delete preview branches. |
| `NEON_PROJECT_ID` | The Neon project id. |

The Vercel project gets `DATABASE_URL` for production from the Neon integration, which is connected to the production environment only. Staging and previews get their database URL and `SESSION_SECRET` from the pipeline at deploy time.

## Rolling back

Production rolls back by promoting the previous Vercel deployment.

1. In the Vercel dashboard, open the project's production deployment and choose **Instant Rollback**, or run `vercel rollback <deployment url>`. On the Hobby plan, the target can only be the deployment just before the current one.
2. The database stays as it is. This change's migrations only create tables, so the previous version runs against the current schema. The rolled-back deployment keeps the environment variables it was deployed with.
3. While rolled back, Vercel stops moving the production domain to new deployments, so a fix released through `main` doesn't go live on its own. Once the production job has deployed the fix, promote that deployment, which also turns automatic assignment back on:

   ```sh
   vercel promote <deployment url>
   ```

   The deployment's URL is in the production job's log.
