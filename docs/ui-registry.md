# UI registry

Status: Implemented 0.4. Last updated: 2026-11-30. Values are in [ui-tokens.md](ui-tokens.md); interaction rules are in [ui-rules.md](ui-rules.md). Props live in the component files; this table says what each one is for.

## Shared components (`src/components/ui/`)

| Component | File | Purpose and states |
| --- | --- | --- |
| `Select` | `select.tsx` | Dropdown for every choice. Listbox with arrows, Home, End, Page keys and type-ahead. Optional search and groups. Bottom sheet under 640 px. Disabled and invalid states |
| `DatePicker` | `date-picker.tsx` | Date field. Calendar popover (`calendar.tsx`) with full keyboard support, min and max, Today and Clear. Month and day names follow the language |
| `DateTimePicker` | `date-time-picker.tsx` | Date plus hour and minute selects. Stores a UTC timestamp, shows East Africa Time (UTC+3) |
| `Pagination` | `pagination.tsx` | First, previous, numbered pages with ellipsis, next, last, a range text and a rows-per-page select (10 default, 25, 50, 100). Compact form under 640 px |
| `usePagination` | `use-pagination.ts` | Slices a list. A new `resetKey` goes back to page 1 |
| `DataTable` | `data-table.tsx` | Paginated table with a caption, column definitions and an empty state. Rows become labelled cards on phones |
| `PaginatedList` | `paginated-list.tsx` | Paginated list of cards or rows |
| `Button`, `ButtonLink` | `button.tsx`, `button-link.tsx` | Primary, secondary, quiet and danger variants, two sizes, optional icon |
| `IconButton` | `icon-button.tsx` | Icon-only button. The label is the accessible name and tooltip |
| `Field`, `TextInput` | `field.tsx`, `text-input.tsx` | Label, hint and error wired with ids |
| `PageHeader` | `page-header.tsx` | Title, description and actions |
| `EmptyState` | `empty-state.tsx` | Icon, title, text and an optional action |
| `StatusBadge` | `status-badge.tsx` | Word plus icon with a tone: neutral, success, warning, danger, info |
| `Menu` | `menu.tsx` | Icon button that opens a menu of radio items |
| `ConfirmDialog` | `confirm-dialog.tsx` | Native dialog with a focus trap, Escape, verb buttons. Unique ids per instance |
| `useDismiss`, `placement` | `use-dismiss.ts`, `placement.ts` | Close on outside press or Escape; position a popover next to its trigger |

## App components

| Component | File | Purpose and states |
| --- | --- | --- |
| `AppProvider` | `src/components/shell/app-provider.tsx` | Validated data, per-tab session, locale and theme; recovers invalid stored data |
| `AppShell` | `src/components/shell/app-shell.tsx` | Header, sidebar, bottom tabs, banners, PWA registration. The landing page skips the chrome |
| `ThemeMenu`, `LanguageMenu` | `src/components/shell/` | Icon menus for theme and language |
| `StatusBanners` | `src/components/shell/status-banners.tsx` | Offline, update, invalid data and storage error notices |
| `Logo`, `LogoMark` | `src/components/brand/logo.tsx` | Ticket mark with P and tear line. Colors come from tokens |
| `LandingHeader`, `LandingFooter`, `RoleCard` | `src/components/landing/` | Landing page parts. A role card opens that role in a new tab |
| `TicketStub` | `src/components/fan/ticket-stub.tsx` | Ticket preview with masked phone and match details |
| `BarChart` | `src/components/org/bar-chart.tsx` | Top-ten bar list with an accessible text summary |
| `EntityManager` | `src/components/admin/entity-manager.tsx` | Admin create, edit and delete for four collections, with validation |

Pages compose these components. Page-specific layout uses the shared CSS classes in `globals.css`, `components.css` and `landing.css`.
