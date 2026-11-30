# Project structure

Status: Implemented 0.3. Last updated: 2026-11-30.

The Next.js application is in `src/`. The root `middleware.ts` sets security headers. The root `index.html` and `prototype/index.html` preserve the existing GitHub Pages prototype while the new app awaits deployment. `pnpm-lock.yaml` and `src/data/seed.json` are generated and committed; `.next/`, coverage and browser reports are ignored.

Core modules: `src/features/` holds browser-only domain rules, `src/lib/store/` validates and persists sample data, `src/data/seed.ts` produces the deterministic JSON loaded at startup, and `src/components/` holds the shared UI. Role layouts hide screens in the browser only and do not provide server-side authorization. See [architecture.md](architecture.md) and [security.md](security.md).

## File inventory

The docs check compares this table with every file under `src/`, `scripts/`, `public/`, `tests/` and `.github/`.

| Path | Purpose |
| --- | --- |
| `.github/pull_request_template.md` | Pull request checklist. |
| `.github/workflows/ci.yml` | Continuous integration workflow. |
| `public/apple-touch-icon.png` | iOS home screen icon. |
| `public/favicon.ico` | Fallback favicon (16, 32 and 48 px). |
| `public/icon.svg` | Logo mark used as the favicon. It follows the light and dark system theme. |
| `public/icons/icon-192.png` | PWA app icon. |
| `public/icons/icon-512.png` | PWA app icon. |
| `public/icons/icon-maskable-512.png` | PWA app icon. |
| `public/manifest.webmanifest` | Manifest asset. |
| `public/sw.js` | Offline cache and update notification service worker. |
| `public/theme-init.js` | Restores saved theme and locale before first paint. |
| `scripts/check-contrast.ts` | Checks UI token contrast. |
| `scripts/check-docs.ts` | Verifies documentation links and exact file inventory. |
| `scripts/generate-seed.ts` | Regenerates the committed sample data. |
| `scripts/lint-copy.ts` | Checks UI copy. |
| `src/app/admin/audit/page.tsx` | Admin audit route and interaction. |
| `src/app/admin/layout.tsx` | Role guard and layout for admin. |
| `src/app/admin/matches/page.tsx` | Admin matches route and interaction. |
| `src/app/admin/more/page.tsx` | Admin more route and interaction. |
| `src/app/admin/organizations/page.tsx` | Admin organizations route and interaction. |
| `src/app/admin/page.tsx` | Admin route and interaction. |
| `src/app/admin/retention/page.tsx` | Admin retention route and interaction. |
| `src/app/admin/stadiums/page.tsx` | Admin stadiums route and interaction. |
| `src/app/admin/users/page.tsx` | Admin users route and interaction. |
| `src/app/components.css` | Styles for the shared UI components (select, menu, pagination, calendar, logo). |
| `src/app/globals.css` | Global styles and design tokens. |
| `src/app/landing.css` | Styles for the landing page. |
| `src/app/landing.test.tsx` | Unit tests for the landing page role cards. |
| `src/app/layout.tsx` | Root metadata, icons, fonts, theme bootstrap and app shell. |
| `src/app/messages/page.tsx` | Messages route and interaction. |
| `src/app/offline/page.tsx` | Offline route and interaction. |
| `src/app/org/audit/page.tsx` | Org audit route and interaction. |
| `src/app/org/broadcasts/page.tsx` | Org broadcasts route and interaction. |
| `src/app/org/fans/page.tsx` | Org fans route and interaction. |
| `src/app/org/incidents/page.tsx` | Org incidents route and interaction. |
| `src/app/org/layout.tsx` | Role guard and layout for organizer. |
| `src/app/org/page.tsx` | Org route and interaction. |
| `src/app/page.tsx` | Landing page with role cards. |
| `src/app/register/page.tsx` | Register route and interaction. |
| `src/app/settings/page.tsx` | Settings route and interaction. |
| `src/app/tickets/page.tsx` | Tickets route and interaction. |
| `src/components/admin/entity-manager.tsx` | Entity manager UI component. |
| `src/components/brand/logo.tsx` | Logo mark and wordmark. Colors follow the theme tokens. |
| `src/components/fan/ticket-stub.tsx` | Ticket stub UI component. |
| `src/components/landing/landing-footer.tsx` | Landing page footer. |
| `src/components/landing/landing-header.tsx` | Landing page header with language, theme and register button. |
| `src/components/landing/role-card.tsx` | Role card that opens a role in a new tab. |
| `src/components/org/bar-chart.tsx` | Bar chart UI component. |
| `src/components/shell/app-provider.test.tsx` | Unit tests for the role entry link and the session. |
| `src/components/shell/app-provider.tsx` | Browser data, session, theme and language context. |
| `src/components/shell/app-shell.tsx` | Header, sidebar, bottom tabs and page chrome for every role. |
| `src/components/shell/language-menu.tsx` | Language icon menu (English, Swahili). |
| `src/components/shell/status-banners.tsx` | Offline, update, invalid data and storage error banners. |
| `src/components/shell/theme-menu.tsx` | Theme icon menu (Light, Dark, System). |
| `src/components/shell/use-shell-status.ts` | Online state, service worker updates and the install prompt. |
| `src/components/ui/button-link.tsx` | Link styled as a button. |
| `src/components/ui/button.tsx` | Button with variants and sizes. |
| `src/components/ui/calendar.tsx` | Keyboard accessible month grid. |
| `src/components/ui/confirm-dialog.tsx` | Confirm dialog UI component. |
| `src/components/ui/data-table.tsx` | Paginated table that becomes cards on phones. |
| `src/components/ui/date-picker.test.tsx` | Unit tests for the date pickers. |
| `src/components/ui/date-picker.tsx` | Date field with a calendar popover. |
| `src/components/ui/date-time-picker.tsx` | Date and time field shown in East Africa Time. |
| `src/components/ui/empty-state.tsx` | Empty list message with icon and action. |
| `src/components/ui/field.tsx` | Label, hint and error wired to a control. |
| `src/components/ui/icon-button.tsx` | Icon-only button with an accessible label. |
| `src/components/ui/menu.tsx` | Icon button that opens a menu of choices. |
| `src/components/ui/page-header.tsx` | Page title, description and actions. |
| `src/components/ui/paginated-list.tsx` | Paginated list of cards or rows. |
| `src/components/ui/pagination.test.tsx` | Unit tests for pagination and the data table. |
| `src/components/ui/pagination.tsx` | Page controls with 10, 25, 50 and 100 rows per page. |
| `src/components/ui/placement.ts` | Popover position next to its trigger. |
| `src/components/ui/select.test.tsx` | Unit tests for the select. |
| `src/components/ui/select.tsx` | Dropdown that replaces the browser select. |
| `src/components/ui/status-badge.tsx` | Status label with tone and icon. |
| `src/components/ui/text-input.tsx` | Text input. |
| `src/components/ui/use-dismiss.ts` | Closes a popover on outside press or Escape. |
| `src/components/ui/use-pagination.ts` | Slices a list into pages. |
| `src/data/countries.ts` | Countries module. |
| `src/data/seed.json` | Generated sample data loaded by the app. |
| `src/data/seed.ts` | Deterministic sample-data generator. |
| `src/features/admin/service.ts` | Admin domain service. |
| `src/features/context.ts` | Shared authorization, filters and audit helpers. |
| `src/features/organizer/service.ts` | Organizer domain service. |
| `src/features/registration/service.ts` | Registration domain service. |
| `src/features/service.test.ts` | Unit tests for domain services. |
| `src/features/service.ts` | Composes the domain services. |
| `src/features/session/service.ts` | Session domain service. |
| `src/i18n/en.json` | EN translations. |
| `src/i18n/sw.json` | SW translations. |
| `src/lib/browser-state.test.ts` | Unit tests for locale, session, theme and event bus. |
| `src/lib/bus.ts` | Bus module. |
| `src/lib/calendar.test.ts` | Unit tests for date helpers. |
| `src/lib/calendar.ts` | Date helpers and East Africa Time conversion. |
| `src/lib/i18n.ts` | I18n module. |
| `src/lib/pagination.test.ts` | Unit tests for page helpers. |
| `src/lib/pagination.ts` | Page count, range and page number helpers. |
| `src/lib/privacy.test.ts` | Unit tests for privacy helpers. |
| `src/lib/privacy.ts` | Privacy helpers and CSV generation. |
| `src/lib/session.ts` | Session module. |
| `src/lib/store/local-store.test.ts` | Unit tests for storage failure and cross-tab lifecycle. |
| `src/lib/store/local-store.ts` | Validated localStorage store with cross-tab updates. |
| `src/lib/store/memory-store.ts` | In-memory store for tests. |
| `src/lib/store/types.ts` | DataStore contract. |
| `src/lib/theme.ts` | Theme module. |
| `src/test/setup.ts` | Setup module. |
| `src/types/index.ts` | Index module. |
| `tests/e2e/a11y.spec.ts` | Accessibility checks for every route in both themes. |
| `tests/e2e/broadcast-sync.spec.ts` | Broadcast sent in one tab appears in another tab. |
| `tests/e2e/fan-register.spec.ts` | Fan registration and ticket actions. |
| `tests/e2e/helpers.ts` | Sign-in and select helpers for browser specs. |
| `tests/e2e/offline.spec.ts` | Offline loading after caching. |
| `tests/e2e/org-export.spec.ts` | Filtered and masked CSV export. |
| `tests/e2e/org-search-reveal.spec.ts` | Organizer search, reveal and audit. |
