# UI audit and fix scope (temporary file)

**Delete this file when the work below is checked in the browser and merged.** It is a working brief, not a project doc. Branch: `ui/audit-fixes` (from `codex/complete-v1`). Blair checks the UI in the browser. Nobody runs Playwright, screenshots or a headless browser for this work. Allowed checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm format:check`.

## 1. Craft Read

Match-day safety register for fans, organizers and admins in Kenya, Tanzania and Uganda. Landing page uses marketing language, the app uses product language. Keep the existing tokens in `docs/ui-tokens.md` (pitch green, ticket gold, Archivo, Inter, JetBrains Mono). Variance 6 on the landing page, 4 in the app. Signature bet: the ticket stub (notch plus dashed tear line) is the brand mark, the hero visual (a real `TicketStub` component) and the section divider motif.

## 2. Requests and decisions

| #   | Request                                                                                                         | Decision                                                                                                                                                               |
| --- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Replace browser dropdowns                                                                                       | One `Select` component (listbox, keyboard, type-ahead, optional search, groups, bottom sheet on phones). No native `<select>` left in `src/`                           |
| 2   | Theme icon, not tabs                                                                                            | `ThemeMenu`: one icon button (sun, moon or monitor) that opens a menu with Light, Dark, System                                                                         |
| 3   | Landing page with hero, sections, footer. Back to home from other screens. Choose roles there. No role dropdown | New `/` page. App header has Logo (home link), a Home button, theme icon and Sign out. Role cards on the landing page sign in with one tap                             |
| 4   | Reusable components. Pagination on every list and table, default 10, then 25, 50, 100                           | Shared `Pagination`, `usePagination`, `DataTable`, `PaginatedList`, plus `Button`, `Field`, `PageHeader`, `EmptyState`, `StatusBadge`                                  |
| 5   | Remove demo and fake wording. One organizer role                                                                | No banner, no `/demo` page, no "demo" text in the UI, ticket codes `PMJ-` not `DEMO-`. One organizer account that sees all six stadiums. Data stays sample data inside |
| 6   | App icon and logo, all sizes, theme aware                                                                       | New SVG mark (ticket silhouette, P, gold tear line). Light and dark favicon, 180 touch icon, 192 and 512 manifest icons, maskable icon, `.ico`                         |
| 7   | Fan app needs a sidebar on wide screens                                                                         | One shell for every role: sidebar from 1024 px, icon rail 768 to 1023 px, bottom tabs under 768 px                                                                     |
| 8   | Date picker component                                                                                           | `DatePicker` (calendar popover) and `DateTimePicker` (kickoff, shown and stored in East Africa Time, UTC+3, no DST)                                                    |

Defaults taken without asking (change them if wrong): the footer keeps one line "Independent project, not affiliated with CAF" because the app uses the AFCON name. Landing copy makes no claim about real SMS delivery, partners or user numbers. The phone code step does not say a code was sent. Swahili strings need a native review before launch. The old split-screen `/demo` page (docs feature F-17) is removed. `docs/demo-script.md` is deleted.

## 3. Component contracts (all in `src/components/ui/` unless noted)

- `Select`: props `id`, `name`, `value: string`, `onChange(value: string)`, `options: {value, label, group?, hint?, disabled?}[]`, `placeholder`, `disabled`, `invalid`, `searchable`, `size: "md" | "sm"`, `aria-describedby`, `aria-label`. Trigger is a button with `role="combobox"`. A visible `<label htmlFor={id}>` works on it.
- `DatePicker`: props `id`, `value: string` (`YYYY-MM-DD` or empty), `onChange(value: string)`, `min`, `max`, `placeholder`, `disabled`, `invalid`, `clearable`. Calendar grid is a dialog with full arrow, Page Up, Page Down, Home, End keys. Month and weekday names follow the app language.
- `DateTimePicker`: props `id`, `value: string` (ISO UTC, or empty), `onChange(iso: string)`, same flags. Date plus hour and minute `Select`s, labelled East Africa Time.
- `Pagination`: props `page`, `pageSize`, `total`, `onPageChange`, `onPageSizeChange`, `pageSizeOptions = [10, 25, 50, 100]`. First, previous, numbered pages with ellipsis, next, last, a "Showing x to y of z" text and a rows-per-page `Select`. Under 640 px it shows previous, "Page x of y" and next.
- `usePagination(items, { resetKey, initialPageSize = 10 })` returns `{ pageItems, paginationProps }`. Changing `resetKey` (filters, search) goes back to page 1. The page is clamped when the list shrinks.
- `DataTable<T>`: props `columns: {id, header, cell(row), align?, className?}[]`, `rows`, `rowKey(row)`, `caption`, `emptyState`, `resetKey`, `initialPageSize`. Renders the table (card layout on phones with `data-label`) and the `Pagination` underneath.
- `PaginatedList<T>`: props `items`, `itemKey(item)`, `renderItem(item)`, `emptyState`, `resetKey`, `initialPageSize`.
- `Button` and `ButtonLink` (`variant`: primary, secondary, quiet, danger; `size`: md, sm; `icon`), `IconButton` (needs `label`), `Field` (label, hint, error, required text, passes `id` and `aria-describedby`), `TextInput`, `PageHeader` (title, description, actions), `EmptyState`, `StatusBadge` (`tone`: neutral, success, warning, danger, info), `Menu` (generic menu button), `useDismiss` (outside click and Escape).
- `src/components/brand/logo.tsx`: `LogoMark`, `Logo` (mark plus wordmark). Uses CSS variables so it follows the theme.
- `src/components/shell/theme-menu.tsx`, `src/lib/calendar.ts` (pure date helpers with tests).

Rules for every component: keyboard complete, visible focus, 44 px minimum target, `aria-*` correct, no color-only state, `prefers-reduced-motion` respected, all text from `t()` (no hard-coded English), tokens from `docs/ui-tokens.md` only.

## 4. Work packages

| Package                                                                           | Owner           | Files                                                                                                                                                            |
| --------------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1 Primitives, CSS, i18n keys, tests                                              | Claude          | `src/components/ui/*`, `src/lib/calendar.ts`, `src/app/globals.css`, `src/i18n/*.json`                                                                           |
| P2 Shell, header, sidebar, theme menu, logo, landing page, icons, manifest        | Claude          | `src/components/shell/*`, `src/components/brand/*`, `src/app/layout.tsx`, `src/app/page.tsx`, `public/*`                                                         |
| P3 Register page, demo and fake wording removal, one organizer, seed, tests, docs | Claude          | `src/app/register/page.tsx`, `src/app/demo/*`, `src/data/*`, `src/features/*`, `src/lib/*`, `tests/*`, `docs/*`                                                  |
| P4 Organizer screens                                                              | Codex session A | `src/app/org/page.tsx`, `org/fans/page.tsx`, `org/broadcasts/page.tsx`, `org/incidents/page.tsx`, `org/audit/page.tsx`, `org/layout.tsx`, `src/components/org/*` |
| P5 Admin and fan list screens                                                     | Codex session B | `src/app/admin/**`, `src/components/admin/*`, `src/app/tickets/page.tsx`, `messages/page.tsx`, `settings/page.tsx`                                               |

At most 2 Codex sessions run at the same time (model `gpt-6-sol`). They edit only their own files. They never edit `globals.css`, `src/i18n/*`, `src/components/ui/*`, `src/components/shell/*`, `src/lib/*`, `docs/*` or `tests/*`. If they need a missing key, class or component they stop and say so in their final message.

## 5. Acceptance (Blair checks in the browser)

- No native dropdown or native date input anywhere. Every list and table has pagination with 10 as the default.
- Landing page: hero, role cards, how it works, privacy, footer. Every app screen has a way back to home.
- No "demo", "fake" or banner text on screen. Only one organizer in the app.
- Sidebar for all roles on wide screens, rail on small tablets, bottom tabs on phones. Landscape phones and tablets keep working.
- Theme icon menu works and the choice persists. Logo and favicon follow light and dark.
- Review items still open from `CODEX-REVIEW.md` that these packages close: R2-01, R2-03, R2-04, R2-05, R2-06, R2-07, R2-08, R2-09.

## 6. Status (2026-11-30)

All packages P1 to P5 are written. Checks that passed: `pnpm typecheck`, `pnpm lint`, `pnpm test` (60 tests, including select, pagination, date picker and landing role-tab tests), `pnpm knip`, `pnpm jscpd`, `pnpm lint:copy`, `pnpm check:docs`, `pnpm check:contrast`, `pnpm format:check`, `pnpm build` (20 routes, `/demo` gone). Not run: Playwright (the e2e specs were rewritten for the new components and roles but never executed) and any browser check.

Please check in the browser, at 360, 768, 1024 and 1440 px, light and dark:

1. Landing page: header, hero, role cards, steps, privacy band, organizer chart, final card, footer. Each role card opens a new tab and the three tabs stay in sync (send a broadcast as organizer, see it in the fan tab).
2. Sidebar on wide screens for fan, organizer and admin, icon rail from 768 px, bottom tabs on phones, sticky header, Home button, theme icon menu, Sign out.
3. Select: open, search (country), keyboard, phone bottom sheet, inside a dialog (admin forms, help request).
4. Date picker (register "Other match", admin audit filters) and kickoff picker (admin matches).
5. Pagination on fans, incidents, broadcasts history, audit, tickets, messages and the four admin tables: 10 rows default, 25 / 50 / 100, arrows, phone layout.
6. Icons: favicon in a light and a dark browser theme, install icon, apple touch icon.
