# Spec: the Accountable MVP

This spec turns `docs/intent.md` into requirements and a design. It follows `docs/TECH_STACK.md` and the brand rules in `.claude/skills/brand/SKILL.md`. Where this spec makes a decision the intent leaves open, it says so and the decision is listed under Concerns.

## Concerns

Decided 2026-12-03: every proposed answer below is accepted as written, and the rest of this spec and `docs/plan.md` assume them.

1. **Two runtimes, not one.** The intent says one runtime may be installed first. The stack needs Node (frontend, npm scripts) and Python via uv (backend). Proposal: the README/STATUS asks for Node only; a `postinstall`/`predev` script checks for `uv` and, if missing, installs it with the official installer for the platform (needs internet once, at install time). If that is not acceptable, the alternative is to document both Node and uv as prerequisites, which breaks the "one runtime" wording.
2. **Offline use and Google Fonts.** The brand fonts come from Google Fonts, but the app must work with no internet connection. Proposal: bundle them with the `@fontsource` packages (Instrument Sans, Instrument Serif, JetBrains Mono) so nothing is fetched at runtime.
3. **Six stages, five brand colours.** The brand gives an order for up to five side-by-side colours; the pipeline has six stages. Proposal: New uses a neutral (Midnight at 15% on white, Midnight text), Qualified Sea Green, Proposal Marigold, Negotiation Coral, Won Cerulean, Lost Raspberry. This keeps the brand's order for the first three open stages. The alternative (Won in Sea Green as "success") breaks the order rule.
4. **Contrast.** White text on Cerulean (about 4.0:1) and on Raspberry (about 3.6:1) is below the 4.5:1 needed for small text. Proposal: use white on those only for text at 14px bold or 18px and up (badges, buttons); use the colour as a tint with Midnight text elsewhere. Sea Green, Marigold and Coral text on white needs darker shades (see Design tokens).
5. **Stage-change entries vs activities.** Activities are note, call or email and can be edited or deleted. The automatic "Moved from Proposal to Negotiation" entries are none of these. Proposal: store them in the activities table with type `stage_change`, created only by the server, shown in timelines and recent activity, and not editable or deletable by hand. They are removed with their deal.
6. **Close date when a deal is won or lost.** The intent says the date is "expected or actual". The dashboard's month-by-month figures and the 90-day Won/Lost columns both depend on it. Proposal: when a deal moves into Won or Lost, its close date is set to today. It can still be edited by hand. Moving back to an open stage leaves the date alone.
7. **"Value reaching each stage" in the funnel.** We only know each deal's current stage. Proposal: a stage's funnel value is the total value of deals currently at that stage or any later stage, counting Won and leaving Lost out. Tracking the furthest stage a lost deal reached would need history the intent doesn't ask for.
8. **A deal's activities in its contact's timeline.** Proposal: this is worked out when the timeline is read, from the deal's current main contact. If the main contact changes, the deal's activities move with it. No copy is stored.
9. **Contact moves to another organization.** A deal's main contact must belong to the deal's organization, but a contact's organization can be edited later. Proposal: when a contact's organization changes, deals of the old organization where they are main contact keep the deal and clear the main contact, and the edit form warns how many deals that affects. The same check applies when a deal's organization is changed: the main contact is cleared if it doesn't belong.
10. **Deals left without an organization.** After an organization is deleted its deals have none, and may still have a main contact. The rule "must have an organization" applies only when a deal is added or edited, so editing such a deal requires picking one first.
11. **Currency format.** The brand says money is always shown with its currency. Proposal: `$12,500` in full, `$12.5k` in tight places like cards and chart axes, and column/axis headings say "(USD)". If the brand owner wants the code shown too, use `USD 12,500`.
12. **Sample data ages.** Dates in the sample data are generated relative to the day the seed runs, so overdue follow-ups and late deals exist on first start. After weeks of use without a reset, the data will look older; `npm run seed` refreshes it.

## Requirements

Numbers in brackets refer to the intent's success criteria.

### General

- R1. `npm run dev` starts the backend and frontend together and prints the URL to open. Opening it lands on the dashboard. [1]
- R2. `npm run seed` wipes the database and loads the sample data. A new database is filled with sample data automatically. [1, 2]
- R3. `npm test` runs frontend unit tests, backend unit tests and end-to-end tests, using a separate database, and fails if any fails.
- R4. Every change is saved on the server immediately; refresh and restart show it. [2]
- R5. Works in current Chrome, Edge, Firefox and Safari, on laptop and desktop widths (1280px and up, usable down to 1024px). Light mode only.
- R6. No network access at runtime beyond localhost.
- R7. No browser console errors or warnings during normal use. [8]

### Tables (Organizations, Contacts, Deals)

- R8. Each table has a search box (matches any text column shown, case-insensitive), sortable columns (click a heading to sort ascending, again for descending), an "Add" button, and Edit and Delete on each row. [2]
- R9. Clicking a row (outside its actions) opens the record's page.
- R10. Delete opens a confirmation that names the record and says what happens to linked records:
  - Organization: "3 contacts and 2 deals will be kept with no organization."
  - Contact: "4 activities will be deleted. 1 deal will be kept with no main contact."
  - Deal: "5 activities will be deleted."
- R11. The Contacts table has a status filter: All, Lead, Qualified, Customer. [3]
- R12. The Deals table shows stage, value, probability, expected revenue and close date. Late deals (open stage, close date before today) are marked with a Raspberry "Late" badge and the date in Raspberry. [4]

### Records

- R13. Organization: name (required), website, industry, notes. Its page shows its details, its contacts and its deals. [3]
- R14. Contact: first name, last name (first name required), email, phone, job title, organization (optional), status (lead, qualified, customer; default lead). Its page shows its details, a link to its organization, its deals, and its timeline. [3]
- R15. Deal: name (required), organization (required on add and edit), main contact (optional, must belong to the organization; the picker only lists that organization's contacts), stage, value in USD (required, 0 or more, whole dollars), probability (0 to 100), close date (required). Its page shows its details, links to organization and main contact, and its timeline. [3]
- R16. Stage defaults: New 10, Qualified 25, Proposal 50, Negotiation 75, Won 100, Lost 0. A new deal takes its stage's probability unless one is typed. When the stage changes, by drag or by edit, the probability resets to the new stage's default. A hand-set probability stays until then. [4]
- R17. When a deal moves to Won, its main contact's status becomes customer. It can be changed back by hand.
- R18. Validation errors show next to the field, in plain words. The server enforces the same rules.

### Activities and timeline

- R19. From a contact or deal page, "Log activity" opens a form: type (note, call, email), description (required), when it happened (defaults to now), optional follow-up date. [5]
- R20. Activities can be edited and deleted from the timeline. A follow-up can be marked done from the timeline or the dashboard.
- R21. A timeline lists entries newest first by date. A contact's timeline includes its own activities plus those of deals where it is main contact, each labelled with the deal name. [5]
- R22. Every stage change writes a `stage_change` entry ("Moved from Proposal to Negotiation") to the deal's timeline, dated now. [5]

### Pipeline

- R23. A board with six columns: New, Qualified, Proposal, Negotiation, Won, Lost. Won and Lost show deals with a close date in the last 90 days. [4]
- R24. Cards show deal name, organization, value, probability and close date. Late cards are marked with a Raspberry "Late" badge.
- R25. Drag a card to any position in any column. It stays exactly where dropped, after refresh too. Moving to another column changes stage and probability (R16, R22, R17). Keyboard drag is supported. [4]
- R26. The board header shows the total value and expected revenue of open deals (New to Negotiation). Each column header shows its count, total value and, for open columns, expected revenue. Figures update the moment a card drops, before the server answers; if the server rejects the move, the card goes back and an error message shows. [4]
- R27. Each column has an "Add deal" button that opens the deal form with that stage set. [4]
- R28. Clicking a card opens the deal page.

### Dashboard

- R29. Shows, using the current data: [6, 7]
  - Four headline figures: open pipeline value, expected revenue, revenue won this month (with change against last month), deals won this month.
  - Line chart: revenue won per month, last 12 months including the current one.
  - Bar chart: deals won (and lost, as a second series) per month, last 12 months.
  - Pipeline visual: a funnel of value per stage, New to Won (concern 7), plus value per open stage as a stacked bar.
  - Follow-ups: activities with a follow-up date and not done, overdue first (Raspberry), then upcoming in the next 14 days, each with a "Done" button and a link to its contact or deal.
  - Recent activity: the latest 10 timeline entries across all records, including stage changes.
- R30. Figures reflect a deal marked won or a new follow-up as soon as the dashboard is opened again (data is refetched on navigation).

### Sample data

- R31. About 12 organizations across at least 5 industries, 40 contacts across all three statuses, 30 deals across all six stages (Won and Lost spread over the past 12 months, open deals closing over the next 4 months, 3 or 4 late), and 60 activities (notes, calls, emails, with some follow-ups overdue, some due this week, some done). Names are invented. Dates are relative to the seed day. The data is generated with a fixed random seed so tests can rely on it.

## Design

### Architecture

```
browser  -->  Vite dev server (frontend/, port 5173)  --/api proxy-->  FastAPI (backend/, port 8000)  -->  SQLite file (data/accountable.db)
```

- Root `package.json`: npm workspace `frontend`; scripts `dev` (runs backend and frontend with `concurrently`), `seed` (`uv run python -m accountable.seed`), `test` (frontend Vitest, then `uv run pytest`, then Playwright).
- `pyproject.toml` and `uv.lock` at the root; backend code in the `accountable` package in `backend/accountable/`, which `pyproject.toml` declares with `backend/` as its module root so uv installs it and `python -m accountable.<module>` works from the repo root.
- Database path comes from `ACCOUNTABLE_DB` (default `data/accountable.db`, git-ignored). Tests set it to a temp file. On start, the backend creates tables if missing and seeds an empty database.
- Pinned ports with a clear message if one is taken.

### Backend

- FastAPI, Pydantic models for input and output, SQLAlchemy Core (`Table` definitions and query builders, no raw SQL), uvicorn.
- SQLite with `PRAGMA foreign_keys=ON`. Each request that changes data runs in one transaction.
- Business rules live in a service layer, not in route handlers: stage defaults, close date on win/loss, auto customer status, stage-change entries, card ordering, delete effects, contact/organization consistency.
- Aggregates for the dashboard and pipeline are computed in SQL via SQLAlchemy Core.

#### Data model

| Table | Columns |
|---|---|
| `organizations` | id, name, website, industry, notes, created_at, updated_at |
| `contacts` | id, first_name, last_name, email, phone, job_title, organization_id (FK, ON DELETE SET NULL), status (`lead`/`qualified`/`customer`), created_at, updated_at |
| `deals` | id, name, organization_id (FK, SET NULL), contact_id (FK, SET NULL), stage, value (integer dollars), probability (0-100), close_date, position (integer order within its stage), created_at, updated_at |
| `activities` | id, type (`note`/`call`/`email`/`stage_change`), contact_id (FK, CASCADE), deal_id (FK, CASCADE), description, occurred_at, follow_up_date, done (bool), created_at, updated_at |

Exactly one of `activities.contact_id` and `activities.deal_id` is set (check constraint). Indexes on all foreign keys, `deals(stage, position)` and `activities(follow_up_date, done)`.

Expected revenue is `value * probability / 100`, computed, not stored.

#### Card ordering

`position` is an integer within a stage. A move request carries the target stage and the index to drop at; the server removes the deal from its old column, inserts it at that index in the new column, and renumbers both columns 0..n-1 in one transaction. Columns are small, so renumbering is cheap and keeps the order simple to test. New deals go to the top of their column.

#### API

All under `/api`, JSON. Errors return `{"detail": "..."}` or field errors with 422.

| Method and path | Purpose |
|---|---|
| `GET/POST /organizations`, `GET/PATCH/DELETE /organizations/{id}` | CRUD; `GET /{id}` includes contacts and deals |
| `GET /organizations/{id}/delete-impact` | counts for the delete confirmation |
| `GET/POST /contacts` (`?status=`), `GET/PATCH/DELETE /contacts/{id}` | CRUD; `GET /{id}` includes organization and deals |
| `GET /contacts/{id}/delete-impact`, `GET /contacts/{id}/timeline` | |
| `GET/POST /deals`, `GET/PATCH/DELETE /deals/{id}` | CRUD; PATCH with a new stage applies stage rules |
| `GET /deals/{id}/delete-impact`, `GET /deals/{id}/timeline` | |
| `POST /deals/{id}/move` `{stage, index}` | pipeline drag |
| `GET /pipeline` | columns with ordered cards and totals |
| `POST /activities`, `PATCH/DELETE /activities/{id}` | `stage_change` entries reject PATCH and DELETE |
| `GET /dashboard` | headline figures, monthly series, funnel, follow-ups, recent activity |
| `GET /meta` | stages with default probabilities, statuses, activity types |

Lists return all rows; search and sort happen in the browser (data is small: tens to low thousands of rows).

### Frontend

- React, TypeScript, Vite, React Router.
- TanStack Query for server data, with invalidation after each change. The pipeline move uses an optimistic update and rolls back on error.
- TanStack Table for the three tables (sorting, global filter).
- dnd-kit (`@dnd-kit/core`, `@dnd-kit/sortable`) for the board, with pointer and keyboard sensors.
- Recharts for the line, bar and funnel/stacked charts.
- Radix UI primitives for dialogs, dropdowns and selects; React Hook Form with Zod for forms.
- date-fns for dates; `Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'})` for money.
- `@fontsource` packages for the three fonts.

#### Chosen look: mockup A, Panels

`docs/mockups/mockup-a-panels.html` (and its PNG) is the reference for the dashboard and pipeline; the other screens follow its style. Chosen because:

- Its layout is the one this spec describes: four headline cards, the revenue line next to the funnel, the won/lost bars next to the open pipeline by stage, then follow-ups and recent activity side by side.
- Every block is a plain white rounded panel on the page background, the most direct reading of the brand. B's tinted column headers and C's dark follow-ups panel add colour blocks the brand doesn't ask for.
- It's the simplest to build and to keep consistent across the other screens.
- B's "Filter cards" box on the pipeline isn't in the requirements, and C's overdue headline makes the dashboard about follow-ups rather than "how sales are going at a glance", which is what the intent asks for.

#### Screens

- **Layout**: a left sidebar (Midnight background, Sea Mist text, Sea Green for the active item) with Dashboard, Pipeline, Deals, Contacts, Organizations; the Accountable wordmark at the top, with a short Instrument Serif tagline. Content on the `#F0F4F5` page background, in white rounded panels with no outlines and a soft shadow.
- **Dashboard**: a row of four headline figure cards; a wide line chart of revenue won next to the funnel; the won/lost bar chart next to the open pipeline by stage; then follow-ups and recent activity side by side.
- **Tables**: a panel with the title, record count, search box, status filter (contacts), and a primary "Add" button; rows with hover state and an actions menu (Edit, Delete).
- **Record pages**: a header panel with the name, key fields and Edit/Delete; linked records in panels below; the timeline as a vertical list with an icon per type and "Log activity" at the top.
- **Pipeline**: six columns that scroll horizontally if needed; each column header has a coloured stage chip, count, totals and an "Add deal" button; cards are white with the deal name, organization, value in JetBrains Mono, probability and close date.
- **Forms**: modal dialogs with labels above fields; Save (primary) and Cancel.
- **Empty states**: a short line and an "Add" button, e.g. "No deals yet."

#### Design tokens (from the brand)

| Token | Value | Use |
|---|---|---|
| `--sea-green` | `#06D6A0` | primary buttons, active nav, Qualified stage; Midnight text on it |
| `--sea-green-ink` | `#037A5C` | Sea Green text on white (about 5.3:1) |
| `--marigold` | `#FFC145` | secondary series, Proposal stage; Midnight text |
| `--marigold-ink` | `#8A5A00` | Marigold text on white (about 5.9:1) |
| `--coral` | `#F78C6B` | third series, Negotiation stage; Midnight text |
| `--coral-ink` | `#B4451F` | Coral text on white (about 5.5:1) |
| `--cerulean` | `#118AB2` | information, links, Won stage, fourth series |
| `--raspberry` | `#EF476F` | late, overdue, destructive actions, Lost stage, fifth series |
| `--midnight` | `#073B4C` | text on light backgrounds, sidebar |
| `--sea-mist` | `#CDD8DB` | text on the dark sidebar |
| `--page` | `#F0F4F5` | page background |
| `--panel` | `#FFFFFF` | panels and cards |

Fonts: Instrument Sans for headings and body, Instrument Serif for the tagline only, JetBrains Mono for money, percentages, dates in tables and ids. Panels are rounded (12px) with no outline. No one-edge borders, no top-of-page rule, no gradient fills except at most a light area fill under the revenue line. Copy is plain: "Add deal", "Log activity", "Delete organization?". No exclamation marks.

Tokens are CSS custom properties so dark mode can be added later by swapping values.

### Testing

- **Backend (pytest)**: stage defaults and hand-set probability; close date on win/loss; auto customer status; stage-change entries; move and renumbering; delete effects for each record type; main contact must belong to the organization; contact org change clears main contact; dashboard figures against known data; seed produces the expected counts and every stage/status.
- **Frontend (Vitest + Testing Library)**: money and date formatting; late-deal rule; column and board totals; optimistic move and rollback; form validation.
- **End to end (Playwright, installed Chrome)**: starts the app on a temp database. Covers success criteria 1 to 6: land on dashboard with data; add, search, sort, edit, delete each record type with the confirmation text; refresh and see changes; contact status filter; drag a card between and within columns and check stage, probability, totals and order after refresh; log an activity with a follow-up and see it in the timeline and on the dashboard, then mark it done; mark a deal won and see the dashboard and the contact's status change. Fails the test on any console error.
- **Manual check (criterion 8)**: before calling the MVP done, go through every section and action in Chrome by eye and record the result in `docs/STATUS.md`.

### Out of scope

As listed in the intent: sign-in and users, dark mode, phone layout, AI, integrations, other currencies, extra reports, tags and custom fields, editable stages, import/export, loss reasons, global search.
