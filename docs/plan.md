# Plan: building the Accountable MVP

This plan builds what `docs/spec.md` describes, within `docs/TECH_STACK.md`. Requirement numbers (R1 to R31) and concern numbers refer to the spec. It follows the spec's answers to all twelve concerns, accepted on 2026-12-03, and the chosen look, mockup A (Panels).

## Files that change

Everything below is new except where marked. `README.md` stays as it is.

### Root

| File | Purpose |
|---|---|
| `package.json` | npm workspace `frontend`; scripts `dev`, `seed`, `test`, `test:unit`, `test:e2e`; dev dependencies `concurrently`, `@playwright/test` |
| `package-lock.json` | generated |
| `pyproject.toml`, `uv.lock` | Python 3.12 project: `fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`; dev group `pytest`, `httpx`. Declares the `accountable` package with `backend/` as its module root (uv build backend), so `uv run python -m accountable.seed` works from the repo root |
| `.python-version` | `3.12` |
| `scripts/check-uv.mjs` | run by `predev`, `preseed` and `pretest`: checks `uv` is on the path and, if not, installs it with the official installer for the platform (concern 1) |
| `scripts/check-ports.mjs` | run by `predev`: stops with a plain message if 8000 or 5173 is taken |
| `playwright.config.ts` | Chrome channel, starts backend and frontend on test ports with a temp `ACCOUNTABLE_DB` |
| `.gitignore` (changed) | add `data/` |

### Backend: `backend/accountable/`

| File | Purpose |
|---|---|
| `__init__.py` | |
| `config.py` | reads `ACCOUNTABLE_DB` (default `data/accountable.db`), creates the folder |
| `db.py` | engine with `PRAGMA foreign_keys=ON` on every connection, `Table` definitions, check constraints and indexes from the data model, `create_all`, a transaction helper |
| `constants.py` | stages and their order, default probabilities, open/closed stages, statuses, activity types |
| `schemas.py` | Pydantic input and output models for every resource, with the validation rules from R13 to R19 |
| `services/organizations.py` | CRUD, delete impact |
| `services/contacts.py` | CRUD, delete impact, organization change clears main contact on that organization's deals (concern 9), timeline (concern 8) |
| `services/deals.py` | CRUD, stage rules (R16, R17, R22, concern 6), main contact must belong to the organization, move and renumbering, delete impact, timeline |
| `services/activities.py` | create, edit, delete, mark done; `stage_change` entries refused |
| `services/pipeline.py` | columns with ordered cards, 90-day Won/Lost window, column and board totals |
| `services/dashboard.py` | headline figures, 12-month series, funnel (concern 7), open value per stage, follow-ups, recent activity |
| `api/__init__.py`, `api/organizations.py`, `api/contacts.py`, `api/deals.py`, `api/activities.py`, `api/pipeline.py`, `api/dashboard.py`, `api/meta.py` | thin route handlers calling the services |
| `main.py` | FastAPI app, routers under `/api`, creates tables and seeds an empty database on startup |
| `seed.py` | `python -m accountable.seed`: wipes and loads sample data (R31), fixed random seed, dates relative to today |
| `seed_data.py` | invented organization, people and deal names, industries |

### Backend tests: `backend/tests/`

`conftest.py` (temp database per test, a test client, small factory helpers), plus one test file per area listed under Proof.

### Frontend: `frontend/`

| File | Purpose |
|---|---|
| `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html` | React + TypeScript + Vite; `/api` proxied to the backend port; Vitest config in `vite.config.ts` |
| `src/main.tsx`, `src/App.tsx` | providers (TanStack Query, router), font imports from `@fontsource` (concern 2) |
| `src/styles/tokens.css`, `src/styles/global.css` | design tokens from the spec as CSS custom properties, base styles |
| `src/api/client.ts`, `src/api/types.ts` | fetch wrapper with error handling, types matching the backend schemas |
| `src/api/hooks.ts` | TanStack Query hooks per resource; invalidation after each change |
| `src/lib/format.ts` | money (`$12,500`, `$12.5k`), percentages, dates |
| `src/lib/deals.ts` | late-deal rule, expected revenue, column and board totals, local reorder for the optimistic move |
| `src/lib/schemas.ts` | Zod form schemas matching the server rules |
| `src/components/Layout.tsx`, `Sidebar.tsx` | sidebar, wordmark, tagline, page frame |
| `src/components/DataTable.tsx` | TanStack Table wrapper: search box, sortable headings, row click, row actions menu |
| `src/components/ConfirmDelete.tsx` | Radix dialog showing the delete-impact text (R10) |
| `src/components/Modal.tsx`, `src/components/form/*` | Radix dialog for forms, labelled fields with errors under them, selects |
| `src/components/StageChip.tsx`, `StatusBadge.tsx`, `LateBadge.tsx`, `Money.tsx` | small shared pieces |
| `src/components/Timeline.tsx`, `ActivityForm.tsx` | timeline list with type icons, log/edit/delete/mark done |
| `src/components/EmptyState.tsx` | |
| `src/features/organizations/*` | list page, record page, form |
| `src/features/contacts/*` | list page with status filter, record page, form (warns about deals losing their main contact) |
| `src/features/deals/*` | list page, record page, form (contact picker limited to the chosen organization) |
| `src/features/pipeline/*` | board, column, card, dnd-kit setup with pointer and keyboard sensors, optimistic move |
| `src/features/dashboard/*` | headline cards, revenue line chart, won/lost bar chart, funnel, open pipeline stacked bar, follow-ups, recent activity |
| `src/**/*.test.ts(x)` | Vitest unit tests beside the code they test |

### End to end: `e2e/`

`fixtures.ts` (a test fixture that fails on any console error or warning, and a helper that reseeds the test database before each file), and one spec file per area listed under Proof.

### Docs

| File | Change |
|---|---|
| `docs/STATUS.md` | how to install and run, what's done, the manual check result |
| `AGENTS.md` | mention `npm test` |

## Order of work

Five phases. Each one ends with its tests passing and a line in `docs/STATUS.md`. Each is small enough for one session.

### Phase 1: Skeleton and data

1. Root `package.json` with workspaces and the three scripts; `pyproject.toml` via `uv init` and `uv add`; `frontend/` via the Vite React TypeScript template.
2. `scripts/check-uv.mjs` and `scripts/check-ports.mjs`.
3. `config.py`, `db.py`, `constants.py`: tables, constraints, indexes, foreign keys on.
4. `seed.py` and `seed_data.py` to the counts and spread in R31.
5. `main.py` with `GET /api/meta` and the startup create-and-seed.
6. A placeholder frontend page that calls `/api/meta` through the Vite proxy.
7. Tests: database setup and seed tests (Proof B1, B2).

Done when `npm run dev` on a fresh clone prints the URL, the page shows data from the backend, and `npm run seed` resets the database.

### Phase 2: Backend rules and API

1. `schemas.py` and the organization, contact, deal and activity services and routes, including delete impact and timelines.
2. Stage rules in `services/deals.py`: default probability, hand-set probability kept, close date on Won/Lost, contact becomes customer on Won, `stage_change` entry.
3. Move and renumbering.
4. Pipeline and dashboard services and routes.
5. Tests: Proof B3 to B11.

Done when every endpoint in the spec's API table exists and the backend tests pass. The rules are proven here, before any UI depends on them.

### Phase 3: Frontend shell, tables and record pages

1. Tokens, fonts, layout and sidebar, following mockup A (`docs/mockups/mockup-a-panels.html`).
2. API client, types, query hooks, formatting and deal helpers.
3. `DataTable`, `ConfirmDelete`, form components.
4. Organizations, Contacts (with status filter) and Deals: list pages, forms, record pages.
5. Timeline and activity form on contact and deal pages.
6. Vitest set up; tests: Proof F1 to F4, F6.
7. Playwright set up with the console-error fixture; tests: Proof E1 to E5.

Done when the three tables and record pages work in Chrome against the real backend.

### Phase 4: Pipeline and dashboard

1. Pipeline board with dnd-kit: columns, cards, drag between and within columns, keyboard drag, optimistic move with rollback, column and board totals, Add deal per column, late cards.
2. Dashboard: headline cards, Recharts line, bar, funnel and stacked bar, follow-ups with Done, recent activity. Data refetched on navigation (R30).
3. Tests: Proof F5, E6 to E9.

Done when the pipeline and dashboard match mockup A in layout and brand, and their tests pass.

### Phase 5: Finish and check

1. `npm test` runs Vitest, pytest and Playwright in that order and fails if any fails.
2. Check in Edge and Firefox by hand; check in Safari if a Mac is available, otherwise note it in STATUS (see Risks).
3. Visual pass against mockup A with Playwright screenshots; fix differences.
4. Manual end-to-end check in Chrome (success criterion 8): every section and action, console open, each screen checked by eye. Record the result in `docs/STATUS.md`.
5. Update `docs/STATUS.md` with how to install and run, and `AGENTS.md` with `npm test`.

## Risks

**What could this break?** Little that exists today: the app is new code in new folders. The only existing files it changes are `.gitignore` (adds `data/`), `AGENTS.md` (adds `npm test`) and `docs/STATUS.md`. `README.md`, `course/` and `community_contributions/` are not touched. Your own data is safe from tests because they use their own database (see the table below).

**Which step is riskiest?** Phase 4's pipeline drag-and-drop: optimistic updates, renumbering, the 90-day Won/Lost window and keyboard drag all meet there, and it's the hardest to drive from Playwright. Second is the automatic uv install in Phase 1, because it runs on machines we can't test here.

| Risk | Why it matters | What we do |
|---|---|---|
| Installing uv automatically | `check-uv.mjs` downloads and runs an installer, which needs internet once, differs per platform, and may not put `uv` on the path of the current shell. This is the step most likely to fail for a non-technical user. We keep it because the intent allows only one runtime to be installed first. | After installing, call `uv` by its install path rather than relying on PATH. Print a plain message with the manual command if it fails. Test on Windows (this machine) first; the Mac and Linux paths are untested until someone runs them. |
| The `accountable` package can't be imported | Backend code lives in `backend/accountable/` but commands run from the repo root, so `python -m accountable.seed` and pytest fail unless the package is installed. | `pyproject.toml` declares `backend/` as the module root, so `uv sync` installs the package in editable mode. Phase 1 proves it by running `npm run seed` and `uv run pytest` from the root. |
| Drag-and-drop ordering | The riskiest feature: optimistic update, renumbering two columns, dropping anywhere including within the same column, keyboard drag, and Won/Lost columns that only show 90 days of deals (so a column's visible index can differ from its stored position). | The server works with the full ordered list for a stage; the client sends the index among visible cards and the server maps it to the right place among all cards in that stage. Unit-test the mapping on both sides; E2E tests drag between and within columns and check order after refresh. |
| Playwright drag with dnd-kit | dnd-kit uses pointer events and activation distance, which `dragTo` doesn't always trigger. | Drive the mouse step by step (`mouse.down`, several `mouse.move` steps, `mouse.up`); also test keyboard drag, which is reliable. |
| Dates and time zones | Late deals, overdue follow-ups, "this month" and the 90-day window all depend on "today". Server and browser could disagree near midnight, and tests could flake at month ends. | Close and follow-up dates are plain dates. The server decides "today" from local time in one function that tests can override. Frontend helpers take "today" as an argument. |
| Stage rules applied twice or not at all | Stage changes come from two places (move and PATCH). | One service function does all stage-change work; both routes call it. Tests cover both routes. |
| Contact and organization consistency | Editing a contact's organization or a deal's organization can leave a main contact that doesn't belong. | Server clears it in the same transaction (concern 9) and tests check both edits. |
| Console errors in E2E | Criterion 8 and R7 demand none, and Recharts and React dev mode can warn (for example on chart sizes or missing keys). | The E2E fixture fails on any console error or warning from the start, so they're fixed as they appear rather than at the end. |
| Tests touching real data | The spec says tests never change your data. | Backend tests use a temp database per test; Playwright starts its own backend on another port with a temp `ACCOUNTABLE_DB`. Tests refuse to start if `ACCOUNTABLE_DB` points at `data/accountable.db`. |
| Safari | Required by the intent but can't be run on Windows. Playwright's WebKit is close but not the same. | Use standard CSS and APIs only; note in STATUS that Safari needs checking on a Mac. |
| Offline at runtime | Any font, icon or chart asset fetched from a CDN breaks R6. | Fonts from `@fontsource`, icons from an npm package, no CDN links. An E2E test blocks all non-localhost requests and checks none were attempted. |
| Seed data looks wrong on a given day | Relative dates plus a fixed random seed can still produce edge cases, such as no deals won this month. | Seed places a few records deliberately (won this month and last month, late deals, overdue follow-ups) and the seed tests check them. |

### Decided against

- Fractional or gap-based positions for cards: renumbering 0..n-1 is simpler to test and columns are small.
- Server-side search and sort: data is small; the browser does it (spec).
- A separate table for stage changes: they live in `activities` as `stage_change` (concern 5).
- Copying deal activities into the contact's timeline: worked out when read (concern 8).
- Docker or a single packaged binary: the stack asks for npm scripts.
- Listing uv as a second prerequisite: simpler, but breaks the intent's "one runtime" wording (concern 1).
- Mockups B and C: see "Chosen look" in `docs/spec.md`.

## Proof

All of these run from `npm test`. "Done" for the MVP also needs the manual check in Phase 5.

### Backend unit tests (pytest, `backend/tests/`)

- **B1 Database**: tables created on a new file; foreign keys enforced; activity must have exactly one of contact or deal.
- **B2 Seed**: about 12 organizations across 5 or more industries, 40 contacts across all three statuses, 30 deals across all six stages, 60 activities; 3 or 4 late deals; overdue and this-week follow-ups exist; Won and Lost spread over 12 months; at least one deal won this month; same output for the same seed and day; reseeding wipes earlier data; an empty database is seeded on startup.
- **B3 Organizations**: create, read with contacts and deals, edit, delete; name required; delete keeps contacts and deals with no organization; delete-impact counts.
- **B4 Contacts**: create, edit, delete, filter by status; first name required; status defaults to lead; delete removes its activities and clears it as main contact on deals; delete-impact counts; changing organization clears it as main contact on the old organization's deals.
- **B5 Deals, validation**: organization required on add and edit; main contact must belong to the organization; value 0 or more; probability 0 to 100; close date required; changing organization clears a main contact that doesn't belong.
- **B6 Deals, stage rules**: new deal gets its stage's probability unless one is given; a hand-set probability survives other edits; a stage change by PATCH or move resets probability; Won or Lost sets close date to today; moving back to an open stage leaves the date alone; Won makes the main contact a customer; a stage change writes one `stage_change` entry with the right text; no entry when the stage doesn't change.
- **B7 Move**: within a column up and down; to another column at top, middle and end; positions are 0..n-1 in both columns after each move; the index maps correctly when Won/Lost hide older deals; new deals go to the top.
- **B8 Activities**: create on a contact and on a deal; edit, delete, mark done; description required; `stage_change` entries refuse PATCH and DELETE; deleting a deal deletes its activities.
- **B9 Timelines**: newest first; a contact's timeline includes activities of deals where it is main contact, labelled with the deal name; changing the main contact moves them.
- **B10 Pipeline**: six columns in order; cards ordered by position; Won and Lost only show the last 90 days; open totals and expected revenue exclude Won and Lost; column totals correct.
- **B11 Dashboard**: against a small hand-built dataset: open pipeline value, expected revenue, revenue won this month and the change against last month, deals won this month; 12-month revenue and won/lost series include zero months; funnel values per concern 7; follow-ups overdue first, then the next 14 days, done ones excluded; recent activity is the latest 10 including stage changes.

### Frontend unit tests (Vitest and Testing Library)

- **F1 Formatting**: `$12,500`, `$12.5k`, `$1.2M`, `$0`, percentages, dates.
- **F2 Late rule**: open stage with close date before today is late; today is not late; Won and Lost are never late.
- **F3 Totals**: expected revenue rounding; column totals; board totals exclude Won and Lost.
- **F4 Forms**: required fields show plain-word errors; value and probability limits; the deal form's contact list only shows the chosen organization's contacts and clears the contact when the organization changes; a new deal from a column has that stage and its probability.
- **F5 Optimistic move**: the local reorder puts the card at the drop index in the target column; totals update before the server answers; on a server error the card returns to its place and an error shows.
- **F6 Tables**: search matches any shown column, case-insensitive; clicking a heading sorts ascending, again descending; the contact status filter.

### End-to-end tests (Playwright, installed Chrome, `e2e/`)

Each starts from freshly seeded test data. Every test fails on a browser console error or warning.

- **E1 Start**: opening the root lands on the dashboard with sample data in every panel; every sidebar section loads with data. [criterion 1]
- **E2 Organizations**: add, search, sort, edit, open the record page and see its contacts and deals, delete with the confirmation counts, then the contacts still exist with no organization; reload shows every change. [2, 3]
- **E3 Contacts**: add a lead, filter by each status, search, sort, edit, open the record page and see the organization link and timeline, delete with the confirmation text; reload shows every change. [2, 3]
- **E4 Deals**: add a deal (organization required, contact picker limited), see a late deal marked, edit the probability by hand, change its stage and see the probability reset, delete with the confirmation text; reload shows every change. [2, 3, 4]
- **E5 Activities**: log a call with a follow-up date on a contact and a note on a deal; both show newest first in their timelines; the deal's note shows in its main contact's timeline; edit and delete an activity. [5]
- **E6 Pipeline drag**: drag a card to another column with the mouse and with the keyboard; stage, probability and the deals list change; a `stage_change` entry appears; board and column totals change at once; drag within a column higher and lower; reload keeps stage and order. [4, 5]
- **E7 Pipeline add**: Add deal in the Proposal column creates a deal at Proposal with 50%; late cards are marked. [4]
- **E8 Dashboard**: the headline figures match the API; a new follow-up appears on the dashboard; marking it done removes it; dragging a deal to Won updates revenue won and deals won this month, its contact becomes a customer, and the move shows in recent activity. [5, 6]
- **E9 Offline and reset**: no request leaves localhost during a full pass of every screen; after changes, running the seed restores the sample data. [2, R6]

### Manual check (criterion 8)

Before the MVP is called done: use every section and every action above in Chrome as a salesperson would, with the console open, and check each screen by eye against mockup A and the brand. Record the date, what was checked and anything found in `docs/STATUS.md`.
