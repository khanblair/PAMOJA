# Progress tracker

Status: Implementation in progress 0.3. Last updated: 2026-11-30. This is the only doc that is edited every session. Plan: [build-plan.md](build-plan.md).

## How to update it

1. At the start of a session, read "Current phase" and "Open questions".
2. When you start a task, set its status to `In progress` and put your role in Owner.
3. When a task's "Done when" is true and `pnpm check` passes, set it to `Done` with the date.
4. At the end of the session, add one line to the session log, list changed files in the file changes log, and list changed docs in the doc changes log.
5. Record every decision and every security finding the day it happens.
6. Do not rewrite old log lines. Add new ones.

## Status values

`Not started`, `In progress`, `Blocked` (say why), `Done` (add date), `Dropped` (say why).

## Current phase

P0 to P4 are implemented locally. `pnpm check` passes. The release and public deployment remain pending, and the user asked to leave headless browser checks for now. The existing root prototype remains live on GitHub Pages. A UI audit (landing page, shared components, roles in tabs, no demo wording) is done on branch `ui/audit-fixes` and waits for a browser check.

## Phase status

| Phase | Status | Effort estimate |
| --- | --- | --- |
| P0 Setup | Done locally (2026-11-30) | 0.75 day |
| P1 Data layer and seed | Done locally (2026-11-30) | 1 day |
| P2 Fan flow | Done locally (2026-11-30) | 1 day |
| P3 Organizer | Done locally (2026-11-30) | 1.5 days |
| P4 Admin | Done locally (2026-11-30) | 1 day |
| P5 Demo mode, polish, deploy | In progress | 1 day |

## Tasks

Owner values: `Lead dev` or `AI agent`.

| ID | Task | Status | Owner | Date done |
| --- | --- | --- | --- | --- |
| P0-01 | Move index.html to prototype/, Next.js app, TypeScript strict, Tailwind, pnpm | Done | AI agent | 2026-11-30 |
| P0-02 | Quality tooling | Done | AI agent | 2026-11-30 |
| P0-03 | Design tokens, fonts, themes | Done | AI agent | 2026-11-30 |
| P0-04 | PWA shell | Done | AI agent | 2026-11-30 |
| P0-05 | Security headers and CSP | Done | AI agent | 2026-11-30 |
| P0-06 | CI, secret scan, dependency audit | Done | AI agent | 2026-11-30 |
| P0-07 | Copy lint and docs check scripts | Done | AI agent | 2026-11-30 |
| P0-08 | Theme switch (System, Light, Dark) | Done | AI agent | 2026-11-30 |
| P1-01 | Types and zod schemas | Done | AI agent | 2026-11-30 |
| P1-02 | DataStore, LocalStore, MemoryStore | Done | AI agent | 2026-11-30 |
| P1-03 | Seed generator and loader | Done | AI agent | 2026-11-30 |
| P1-04 | Session and route guards | Done | AI agent | 2026-11-30 |
| P1-05 | Audit service | Done | AI agent | 2026-11-30 |
| P1-06 | Event bus | Done | AI agent | 2026-11-30 |
| P1-07 | i18n | Done | AI agent | 2026-11-30 |
| P1-08 | Privacy helpers | Done | AI agent | 2026-11-30 |
| P2-01 | Shell, landing, role switcher | Done | AI agent | 2026-11-30 |
| P2-02 | Ticket form with live stub and Other match | Done | AI agent | 2026-11-30 |
| P2-03 | Demo phone code step | Done | AI agent | 2026-11-30 |
| P2-04 | Ticket card and My tickets | Done | AI agent | 2026-11-30 |
| P2-05 | Delete my data | Done | AI agent | 2026-11-30 |
| P2-06 | Safety actions and incidents | Done | AI agent | 2026-11-30 |
| P2-07 | Language toggle | Done | AI agent | 2026-11-30 |
| P3-01 | Dashboard and filters | Done | AI agent | 2026-11-30 |
| P3-02 | Fan table | Done | AI agent | 2026-11-30 |
| P3-03 | Search | Done | AI agent | 2026-11-30 |
| P3-04 | Reveal | Done | AI agent | 2026-11-30 |
| P3-05 | CSV export | Done | AI agent | 2026-11-30 |
| P3-06 | Broadcasts | Done | AI agent | 2026-11-30 |
| P3-07 | Incidents | Done | AI agent | 2026-11-30 |
| P3-08 | Org audit view | Done | AI agent | 2026-11-30 |
| P4-01 | Entity tables | Done | AI agent | 2026-11-30 |
| P4-02 | Full audit log | Done | AI agent | 2026-11-30 |
| P4-03 | Retention clock and purge | Done | AI agent | 2026-11-30 |
| P4-04 | Reset demo data | Done | AI agent | 2026-11-30 |
| P5-01 | Split-screen demo | In progress | AI agent | |
| P5-02 | Offline and install (includes M-01, M-02, M-03, M-05) | Done | AI agent | 2026-11-30 |
| P5-03 | Accessibility pass (includes M-04) | In progress | AI agent | |
| P5-04 | Performance pass | In progress | AI agent | |
| P5-05 | Release security checklist | In progress | AI agent | |
| P5-06 | Deploy and device smoke test | Blocked (publication approval and device smoke test) | AI agent | |
| P5-07 | Demo script | Done | AI agent | 2026-11-30 |
| S-01 to S-04 | Stretch tasks | Not started | | |

## Decisions log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-11-30 | Main goal of the rebuild is to pitch to clients and show them the product | Owner's stated goal |
| 2026-11-30 | Prisma, hosted Postgres and Auth.js were considered, then deferred to v2. v1 has no real backend and uses demo data for everything | Owner changed their mind to keep v1 fast and safe |
| 2026-11-30 | Phone verification in v1 is a fake code | Follows from no backend |
| 2026-11-30 | Data layer sits behind a `DataStore` interface | Makes the v2 database swap small |
| 2026-11-30 | Fans do not need an account in v1 | Faster registration |
| 2026-11-30 | Privacy wording is "designed with these laws in mind", not "compliant" | No legal review yet |
| 2026-11-30 | Gate or zone field and targeting are a stretch task (S-01) | Not in the owner's product definition for v1 |
| 2026-11-30 | Excel export is masked by default. Full numbers need a reason and are logged | Privacy by design. Owner to confirm (open question 4) |
| 2026-11-30 | Rebuild stays the plan. `index.html` is the reference. Docs follow its colors (with 4 contrast fixes), fonts (Archivo, Inter, JetBrains Mono), 16 px text, ticket stub layout and organizer view. Token names follow the docs, with a name map in ui-tokens.md. Defaults for the rest: Vercel, Lucide icons, 48 px tap size, docs elevation and motion tokens, `pamoja:` storage keys, 1040 and 1120 px content widths | The first docs were written without reading the repo. Blair asked for the recommended answer on the rest, because this is a demo |
| 2026-11-30 | Changes to earlier rows: export is CSV, not Excel (still masked by default). Consent text says "handled under" the three acts, not "designed with these laws in mind". Split-screen stays in v1. Fans pick a match from a fixture list or "Other match", and Other-match fans are visible to every organizer. Added a theme switch (System, Light, Dark) and navigation per device class | Blair's answers. The consent wording is a legal claim that needs review. Other-match visibility breaks the stadium scope rule for those rows |
| 2026-11-30 | Kept root `index.html` to preserve the existing GitHub Pages prototype, and copied it to `prototype/index.html`. The Next.js app targets a server-capable host because root `middleware.ts` sets headers | Existing public demo remains available while the rebuild awaits publication |
| 2026-11-30 | The generated `seed.json` is loaded by the app; `seed.ts` is its deterministic source. Reveal reason is optional, but full-number CSV export requires a reason. Reset preserves audit entries. Split-screen demo roles are limited to same-origin named frames | Resolves review intent questions using the documented product behavior and demo constraints |
| 2026-11-30 | The CSV apostrophe prefix and UTF-8 BOM remain. They protect formula-like cells and make exported text easier to open in spreadsheet software. Storage quota remains a demo limit; a visible error appears if a write fails | Fake-data browser-only release; real data requires server persistence |
| 2026-11-30 | UI audit: one landing page at `/` with a card per role. Each role opens in its own tab and the session is kept per tab in `sessionStorage`, so fan, organizer and admin run side by side. There is no role dropdown and no demo banner, `/demo` page or demo wording. One organizer account sees all stadiums. The fan app uses the same sidebar, rail and bottom tabs as the other roles. A sticky header holds a Home button, a theme icon menu and Sign out. Footer keeps one independence note | Blair's UI audit request. Supersedes F-17 (`/demo` split-screen page), the demo banner rule and the fan top-tabs rule |
| 2026-11-30 | Role cards are real links with `target="_blank"` and `?as=<role>`, not `window.open`. A script-opened tab can be blocked by the browser and the card then did nothing or opened in the same tab. The provider signs the new tab in once and removes the parameter. Saved data from an older seed version is replaced from the seed | Blair reported that the role buttons did not open a new tab. Saved data from before the single organizer user had no `organizer`, so sign-in failed silently |

## Open questions

See product-scope.md section 12 (questions 1 to 8), mobile.md section 15, and library decisions LD-01 to LD-04 in library-docs.md. Add new ones here with a date.

| Date | Question | Owner | Answer |
| --- | --- | --- | --- |
| 2026-11-30 | Does the existing code in the GitHub repo contain anything to reuse? Check before P0-01 and record the answer | Lead dev | Yes. The whole prototype, `index.html`. See the decisions log |
| 2026-11-30 | Open items from the alignment | Lead dev | GitHub Pages keeps root `index.html`; CSV retains formula safety prefix and BOM; masking hides short numbers; root middleware sets headers; Archivo loads width axis. Contribution rules and official tournament data remain to be confirmed before publication. |

## Security findings

| Date | Finding | Severity | Status | Fix |
| --- | --- | --- | --- | --- |
| 2026-11-30 | Next prerendered hydration requires inline script/style allowances in the current CSP | Medium, demo only | Accepted for fake data | Use nonce CSP and server-side authorization before real data |
| 2026-11-30 | Browser storage can fill, and demo role checks are client-side | Medium, demo only | Accepted for fake data | Store failure banner; replace storage and authorization in v2 |

## Session log

| Date | Who | What happened |
| --- | --- | --- |
| 2026-11-30 | AI agent | Reviewed the live demo, agreed v1 scope, created the 15 project docs |
| 2026-11-30 | AI agent | Read the repo, compared the docs to `index.html`, asked Blair the alignment questions, updated the docs. Nothing committed |
| 2026-11-30 | AI agent | Built the local Next.js PWA and domain services, resolved the Codex review items, added root middleware, and passed `pnpm check`, formatting, audit and coverage (25 unit tests; 90.72% combined feature/library lines). Browser suite had five passes and one split-screen timeout; user deferred further headless checks. Publication remains pending. |
| 2026-11-30 | AI agent | UI audit and fixes on branch `ui/audit-fixes`: shared Select, DatePicker, DateTimePicker, Pagination, DataTable and other components; landing page; new shell; logo and icons; roles in tabs; demo wording removed; one organizer. Two Codex sessions migrated the organizer, admin and fan list screens. Not checked in a browser |
| 2026-11-30 | AI agent | Branch `ui/role-tabs-and-spacing`: dropdown label spacing, role cards as new-tab links, seed version check, loading guard on role layouts. Not checked in a browser |

## File changes log

| Date | Files |
| --- | --- |
| 2026-11-30 | Created `docs/` with 15 markdown files. No code yet |
| 2026-11-30 | Rewrote `docs/ui-tokens.md`. Edited the other docs. No code changed |
| 2026-11-30 | Next.js app files in `src/`, `public/`, `scripts/`, `tests/`, root config and `middleware.ts`; deterministic seed; CI and hooks |
| 2026-11-30 | `src/components/ui/*` (new), `src/components/brand`, `src/components/landing`, `src/components/shell/*`, `src/app/page.tsx`, `landing.css`, `components.css`, `globals.css`, `src/lib/calendar.ts`, `src/lib/pagination.ts`, role screens, `tests/e2e/*`, `public/icon.svg`, favicon and app icons; `/demo` page removed |

## Doc changes log

| Date | Doc | Change |
| --- | --- | --- |
| 2026-11-30 | All 15 docs | First draft |
| 2026-11-30 | ui-tokens.md, README.md, project-overview.md, product-scope.md, architecture.md, project-structure.md, build-plan.md, code-standards.md, development.md, library-docs.md, ui-rules.md, ui-registry.md, mobile.md, security.md | Aligned to the prototype `index.html`. See the decisions log |
| 2026-11-30 | README.md, architecture.md, code-standards.md, development.md, library-docs.md, mobile.md, project-structure.md, security.md, ui-registry.md, ui-tokens.md, progress-tracker.md, demo-script.md | Updated to match the local implementation, host requirements, security limits and review outcomes |
| 2026-11-30 | README.md, docs/README.md, project-overview.md, product-scope.md, architecture.md, development.md, mobile.md, security.md, ui-rules.md, ui-registry.md (rewritten), ui-tokens.md, library-docs.md, project-structure.md | UI audit: components, landing page, roles in tabs, nav by device, no demo wording. `demo-script.md` deleted |

## Notes for later

- The first docs were written without reading the repo. They were aligned to `index.html` on 2026-11-30.
- The prototype is one `index.html`: inline CSS and JavaScript, `localStorage` key `pamoja-demo-db`, no build, no tests. Its Organizers tab is open to every visitor.
- Do not copy prototype bugs into the rebuild: failing focus/input contrast, 15 px inputs, unchecked CSV formulas, export that ignores filters, or stale artifact code.
- Stadium names, fixtures, ticket code format and tournament dates are placeholders until confirmed with the organizers.
- Swahili text needs a native review before the first pitch.
- The pitch walkthrough is in demo-script.md.
- Before any real data: complete the production gate in security.md section 17.
