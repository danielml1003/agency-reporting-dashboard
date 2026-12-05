# CLAUDE.md

Ground rules for this repository: a reporting dashboard for a marketing agency, with an admin view and one view per brand. These rules apply to every session and every change.

## Sources of truth

- The plan is in `openspec/changes/agency-reporting-dashboard/`:
  - `proposal.md`: why and scope.
  - `design.md`: decisions 1–17.
  - `specs/`: behaviour and expected values.
  - `tasks.md`: build order.

  After the change is archived, the specs live in `openspec/specs/`.
- The specs outrank memory and habit. If the code, a spec and the design disagree, stop and say so. Fix the plan first (`/opsx:update`), then the code.
- The workbook `data/weekly-and-daily-reports.xlsx` is read-only. Nothing writes to it.
- The workbook is never committed. The repo is public and the file holds internal notes, so git ignores it, and CI decodes it from a secret (design Decision 15).
- Next.js 16 differs from older versions. Before writing Next.js code, read @AGENTS.md and the matching guide in `node_modules/next/dist/docs/`. `next dev` maintains `AGENTS.md`, so commit its changes as they appear. Treat upgrade reminders from `next dev` or `next build` as follow-ups to report, never as work inside a task.
- The data ends Wednesday 2 Dec 2026, and "today" is Thursday 3 Dec 2026. The app takes that date from the data, never from the system clock.

## Check before answering

1. Read before you answer. Open the relevant spec, design decision or code; don't answer from memory of an earlier session.
2. Look up or compute every number you state, and say where it came from (a spec scenario, a test, a query).
3. Keep what you checked apart from what you assume, and label each.
4. Before proposing something, check whether `design.md` already decided it. If you disagree with a decision, say so and why; never work around it quietly.
5. If a task is unclear, or needs more than it describes, ask before building.
6. Work is done only when typecheck, lint and tests pass. Report failures as they are.

## Workflow

- Build through `/opsx:apply`, one task at a time.
- Keep each change to its task. No drive-by refactors; note them as follow-ups instead.

### One task, one commit

The user has given standing permission to commit after each task without asking. For every task, in this order:

1. Build it, together with the tests it owes.
2. Run its stated verification, plus typecheck, lint and the unit tests.
3. Review the task's diff for bugs: run the `code-review` skill at medium effort on the uncommitted changes, and read the diff against the task's spec scenarios. Fix what you find, then repeat step 2.
4. Tick the task's checkbox in `tasks.md`.
5. Commit the code, its tests and the tick together, as `Task 4.3: <what it does>`. The commit body says what was checked.

- Never put two tasks in one commit, and never split one task across commits.
- A bug found later in a finished task gets its own commit: `Fix task 4.3: <the bug>`.

### Review stops

- Use one feature branch per task group, cut from `staging`, for example `feature/1-project-skeleton`.
- At the end of each group, push the branch, open its pull request into `staging`, and stop. Start the next group only after the user has reviewed this one. This overrides `/opsx:apply`'s default of continuing until all tasks are done.
- Stop earlier if a review finds something that needs the user's decision.
- Merge a pull request, or release `staging` to `main`, only when the user says so.

### Git (design Decision 15)

- Releases go from `staging` to `main` through a pull request.
- Merge commits only.
- `main` and `staging` never take direct pushes.

## Architecture (design Decision 14)

Each layer imports only from the layers listed in its row:

| Folder | Holds | May import |
|---|---|---|
| `src/domain/` | Domain types, metrics, alert rules, the estimate. Pure functions only. | Nothing that does I/O |
| `src/ingest/` | Workbook reader, parsers, cleaning fixes, ledger check, seed | `domain`, `server/db` |
| `src/server/db/` | Schema, migrations, queries | `domain` types |
| `src/server/auth/` | Session, `requireAdmin`, `requireBrand` | `server/db` |
| `src/server/projections/` | Admin view, brand view (allowlist) | `domain`, `server/db` |
| `src/components/` | Shared UI; shadcn/ui copies in `ui/` | Projection types only, `lib` |
| `src/lib/` | Small UI helpers, such as shadcn's `cn` | Nothing under `src/server/` |
| `src/app/` | Pages (server components) and client components | `server/projections`, `server/auth`, `components` |

- Everything under `src/server/` starts with `import "server-only"`.
- Client components receive projection types only, imported with `import type`. Never pass a database row or the admin projection to a client component or a brand page.
- The brand view is built field by field from the allowlist (Decision 9), never by deleting fields from a full record.
- Every page that reads report data calls `requireAdmin` or `requireBrand` itself. The request-level redirect is never enough on its own.
- No API routes in this change, and no shared caching of signed-in pages.
- Domain code never reads the clock, environment variables or the database. Pass `asOf`, data and settings in as arguments.

## Code rules

### SOLID, as it applies here

- **Single responsibility:** one module has one reason to change: reading the workbook, one cleaning fix, one metric, one rule, one view. A function does one thing, and its name says what.
- **Open/closed:** attention rules and data fixes are lists of small objects, each with an id and a `detect` or `evaluate` function. To add a rule, add an entry; don't grow a `switch`.
- **Liskov substitution:** every rule and fix honours the same contract. Nothing outside the list special-cases one by its id.
- **Interface segregation:** functions and components take the narrowest type they need, such as a brand card rather than the whole brand row.
- **Dependency inversion:** `domain` depends on plain types. `server/db` and `ingest` adapt to those types, not the other way round.

### Size limits

| Unit | Aim | Hard limit |
|---|---|---|
| Function | 20 lines | 40 lines |
| Component, including its JSX | 80 lines | 120 lines |
| File | 200 lines | 300 lines |
| Function parameters | – | 3; beyond that, pass one named options object |
| Component props | – | 5; beyond that, pass one typed view object |
| Nesting of `if`, loops and `switch` | – | 2 levels |
| JSX depth | – | 4 levels; deeper markup goes into a subcomponent |

- Blank lines and comments don't count.
- Over the aim: look for a split. Over the hard limit: never commit it.
- Lint enforces every hard limit except props (task 1.4), so CI fails code that goes over. Review checks props.
- Exemptions:
  - Test files skip the function and file limits, because a `describe` block holds many tests. Each test still covers one scenario.
  - The shadcn/ui copies in `src/components/ui/` and generated migrations skip all size limits.

### Shape

- One level of abstraction per function. Prefer early returns to `else` chains, and never nest ternaries.
- One component per file. Components render: they receive computed values and never compute business figures.
- A component's handlers and hooks count toward its lines. Move any logic longer than a few lines into a named function in a `.ts` file. Lint gives every function in a `.tsx` file the 120-line component limit, so helpers there would escape the 40-line limit.
- Split by responsibility, not by line count alone.

### Naming

- Use the words the specs use: `costPerNewCustomer`, `spendPlusFee`, `daysOfBudgetLeft`, `notTracked`, `isPartial`. One word per concept, everywhere.
- Put the unit in the name when it isn't obvious: `spendCents`, `feeRate`, `daysLeft`.
- Name booleans as questions: `isPartial`, `hasDailyData`.
- No abbreviations except the domain's own: CPA, CPM, CTR, ROAS, AOV.

### Types and values

- TypeScript in strict mode. No `any`, no unchecked `as`, no `!` to silence the compiler.
- Validate outside input at the edge (environment variables, workbook cells, form fields), then pass typed values inward.
- Money: round to whole cents at load, then store and calculate in integer cents. Round ratios and format dollars only for display. Compare money with a 1-cent tolerance.
- No magic numbers. The alert thresholds (1.2, 1.5 and 0.8 of target; 7 and 14 days) and the 4-week window are named constants in one module. The 15% fee rate comes from the brand record.
- Compute every ratio (CPA, CPM, CTR, AOV, ROAS) in `domain` from raw totals. The sheet's ratio columns may be stored (Decision 13) but are never used for a figure, and its total rows are ignored.
- Each business rule is defined once. Views and tests import it rather than restating it.

### Errors

- Fail loudly, with context: brand, week, field. No empty `catch`, and no silent defaults for missing data.
- The seed stops at the first failed check. Pages answer through the gates: a redirect to sign-in, or 403.

### Comments

- Code says what; comments say why. Point a rule at its source, for example `// Decision 8: the estimate never enters a main figure`.
- No commented-out code. No TODO without a task number.

## Tests (design Decision 16)

- Every task lands its own tests. Name each test after the spec scenario it proves.
- Expected values come from the spec scenarios. If a test fails, find out why. Never change an expected value without changing the spec first.
- Pure `domain` code gets Vitest unit tests. Access and pages get Playwright tests.
- Brand isolation tests check the data a page receives, not only what it displays.

## Secrets and brand data

- No secrets, passwords or `.env` files in the repo. Configuration comes from environment variables, all listed in `.env.example`.
- Internal data never reaches a brand page:
  - agency costs, profit, internal comments, Brands-tab notes, payment behaviour, alerts and recommendations;
  - other brands' data.
