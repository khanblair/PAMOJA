# Architecture

Status: Implemented demo 0.3. Last updated: 2026-11-30. Security details live in [security.md](security.md).

## 1. System diagram

v1 uses the Next.js server for pages and root middleware security headers. All domain logic and fake data remain in the browser. The data layer sits behind an interface, so a real database can replace it later by changing one folder.

```mermaid
flowchart TD
  subgraph Browser
    UI[Pages and components]
    SVC[Feature services]
    STORE[DataStore interface]
    LOCAL[LocalStore: localStorage]
    BUS[Event bus: BroadcastChannel]
    SW[Service worker: cache]
  end
  SEED[(seed.json)]
  UI --> SVC --> STORE --> LOCAL
  SVC --> BUS
  BUS --> UI
  SEED --> LOCAL
  SW --- UI
  STORE -.v2.-> PRISMA[PrismaStore + Postgres]
  UI -.v2.-> AUTH[Auth.js]
```

Dotted lines are v2 and are not built in v1.

## 2. Processes

| Process | Where | Notes |
| --- | --- | --- |
| Next.js app and root middleware | Host | Serves pages and security headers; stores no fan data |
| Service worker | Browser | Caches app shell, fonts, offline page |
| Seed generation script | Developer machine | `pnpm seed:generate` writes `src/data/seed.json` |

No application API, database or background jobs in v1. `pnpm start` serves the production build.

## 3. Modules and what each owns

| Module | Path | Owns |
| --- | --- | --- |
| Pages | `src/app` | Routes, layouts, route guards |
| UI components | `src/components` | Visual pieces. No business rules |
| Features | `src/features` | Registration, organizer, admin and session services, context and tests |
| Data store | `src/lib/store` | `DataStore` interface, `LocalStore`, `MemoryStore` (tests) |
| Session | `src/lib/session` | Role entry, current role. Kept in `sessionStorage`, so each tab has its own. A role entry link (`/org/?as=organizer`) signs in the tab it opens in, once, and the provider then removes the parameter |
| Event bus | `src/lib/bus` | Cross-tab messages |
| i18n | `src/lib/i18n` | Dictionaries, language choice |
| Theme | `src/lib/theme` | System, Light, Dark choice and the before-paint script |
| Export | `src/lib/privacy` | CSV builder and formula protection |
| Privacy helpers | `src/lib/privacy` | Phone masking, ticket code normalizing, retention dates |
| Types | `src/types` | Shared types |

The service facade in `src/features/service.ts` composes registration, organizer, admin and session services. The deterministic generator in `src/data/seed.ts` produces `seed.json`, which the app loads and validates.

## 4. Internal communication

- Components call feature services through `AppProvider`. Services call the `DataStore`. The provider handles the per-tab session, theme and locale storage.
- After a write, the store emits a `store:changed` event. Hooks subscribe (through `useSyncExternalStore`) and re-render.
- The event bus carries the same events to the other open tabs, one tab per role.
- Services return a `Result` (`ok` or `error` with a code). They do not throw for expected failures.

## 5. Key flows

**Register a ticket**
1. Fan fills the form. Client checks the format with the zod schema.
2. `registration.register()` normalizes the code, checks the code is unused, creates a `pending_code` record.
3. Fan enters a 6-digit code. `registration.verifyPhoneCode()` accepts any 6 digits, sets `active`.
4. Audit entry `registration.create`. Event `store:changed`. Ticket card shows.

**Find and reveal**
1. Organizer types a ticket code or phone. `search.run()` filters registrations inside the organizer's scope.
2. Result row shows masked phone. Audit entry `search.run` (type only).
3. Organizer clicks Reveal, confirms. `reveal.phone()` returns the full number and writes `phone.reveal`. UI hides it again after 30 seconds.

**Broadcast**
1. Organizer picks audience and message, confirms the count.
2. `broadcast.send()` creates the broadcast, builds simulated deliveries, writes `broadcast.send`.
3. A `store:changed` event goes on the bus. A fan view for that match shows the message. Delivery states advance on timers.

**Help request**
1. Fan taps "I need help" and picks a reason.
2. The fan check-in service adds a help incident for the stadium. `store:changed` reaches organizer views.

## 6. State machines

**Registration**

```
(new) -> pending_code -> active -> deleted
                           |
                           +-> purged   (retention or simulated purge)
```
- `pending_code` expires after 15 minutes and is removed.
- `deleted` and `purged` records are removed from storage. Only the audit entry remains.

**Broadcast**

```
draft -> confirming -> sending -> done
                         |
                         +-> done_with_failures
```

**Incident**

```
open -> acknowledged -> closed
```

**Session**

```
signed_out -> signed_in(role) -> signed_out
```

## 7. Data model

All ids are strings from `crypto.randomUUID()` in new data, and readable ids (`reg_001`) in seed data.

| Entity | Fields |
| --- | --- |
| User | id, name, role (`fan`, `org`, `admin`), orgId?, active |
| Organization | id, name, countryCode |
| OrgScope | orgId, stadiumIds[] |
| Stadium | id, name, city, countryCode, isPlaceholder |
| Match | id, stadiumId, label, kickoffAt (ISO), status (`scheduled`, `live`, `finished`, `changed`) |
| Registration | id, ticketCode (unique, normalized), matchId?, stadiumId?, otherMatch? {venue, date}, country (ISO alpha-2, or `OTHER` for outside Africa), dialCode, phone (E.164), phoneVerifiedAt, consentAt, consentVersion, locale, status, checkIn?, ownerKey, createdAt, updatedAt |
| Broadcast | id, orgId, authorId, audience {stadiumId?, matchId?, countries?}, templateId?, body, language, createdAt, status, recipientCount |
| BroadcastDelivery | broadcastId, registrationId, state (`queued`, `sent`, `delivered`, `failed`), at |
| Incident | id, stadiumId, matchId?, registrationId?, kind (`help_request`, `lost_child`, `medical`, `fixture_change`, `other`), note, status, createdAt, createdBy |
| AuditEntry | id, at, actorId, actorRole, action, targetType, targetId, meta |
| Meta | seedVersion, tournamentEndDate, lastResetAt |

Rules:
- `ticketCode` is unique among active and pending records.
- A registration has `matchId` and `stadiumId`, or `otherMatch`. Rows with `otherMatch` are the Unassigned bucket (see security.md section 3).
- `ownerKey` is a user id for the seeded fan role, otherwise a random device id.
- `checkIn` is `{ state: "safe" | "help", at }`.
- Audit `meta` never holds a phone number or a full ticket code.

Audit actions: `auth.login`, `auth.logout`, `registration.create`, `registration.delete`, `search.run`, `phone.reveal`, `export.create`, `broadcast.send`, `broadcast.advance`, `incident.create`, `incident.update`, `admin.update`, `admin.delete`, `data.reset`, `retention.purge`.

## 8. API

There is no HTTP API in v1. The internal service API is the contract.

| Service method | Who may call | Result |
| --- | --- | --- |
| `register(input)`, `verifyPhoneCode(id, code, ownerKey)` | fan or visitor | Pending then active registration |
| `listMine(ownerKey)`, `deleteRegistration(id, ownerKey)`, `checkIn(id, ownerKey, state, reason?)` | record owner | Own tickets, deletion, safe/help state |
| `listVisible(actor, filters)`, `search(actor, query, filters)` | scoped organizer or admin | Masked registrations |
| `revealPhone(actor, id, reason?)`, `exportCsv(actor, filters, options)` | scoped organizer or admin | Logged reveal or CSV; full numbers need export reason |
| `sendBroadcast(actor, input)`, `advanceBroadcast(actor, id)`, `listBroadcasts(actor)` | owning organizer | Simulated broadcast and delivery state |
| `listMessages(ownerKey)` | fan or device owner | Matching in-app deliveries |
| `createIncident(actor, input)`, `updateIncident(actor, id, status, note?)`, `listIncidents(actor)` | scoped organizer; admin can list | Incident workflow |
| `listAudit(actor, filters)` | own organization or admin | Audit entries |
| `updateEntity(actor, collection, entity)`, `deleteEntity(actor, collection, id)`, `purge(actor)`, `reset(actor)` | admin | Administration and retention |
| `recordAuth(actor, action)` | active user | Authentication audit |

Services return a `Result` for expected errors. The facade is `src/features/service.ts`; schemas and shared types are in `src/types` and local feature modules.

The bus publishes `store:changed` to other same-origin tabs. The session is per tab and is not shared.

Future v2 routes (not built): `POST /api/registrations`, `GET /api/org/registrations`, `POST /api/org/broadcasts`. They would wrap the same services.

Shared types live in `src/types`. Registration and organizer inputs are validated with zod at their service entry points.

## 9. Files on disk

| File | Purpose |
| --- | --- |
| `src/data/seed.json` | Generated fake data (committed) |
| `public/manifest.webmanifest` | PWA manifest |
| `public/icons/*` | App icons (192, 512, maskable) |
| `public/sw.js` | Service worker source |
| `src/i18n/en.json`, `src/i18n/sw.json` | UI text |

Browser storage keys (all prefixed `pamoja:`): `data`, `session`, `deviceId`, `locale`, `theme`. If stored data fails schema validation, the app offers "Reset data". The `session` key lives in `sessionStorage` (per tab); the others are in `localStorage`. Saved data carries `meta.seedVersion`. When it differs from the app's seed version, the store starts again from the seed, so changes to users or sample data never leave a browser with data the app cannot use.

## 10. Performance budgets

| Item | Budget |
| --- | --- |
| Register page first load JS | Under 200 KB gzip |
| Any other route, extra JS | Under 120 KB gzip |
| LCP (Slow 4G, mid-range phone profile) | Under 2.5 s |
| Interaction to next paint | Under 200 ms |
| Search over 60 seeded fans | Under 300 ms |
| Table render | Paginate at 25 rows |
| Fonts | Three families (Archivo, Inter, JetBrains Mono), WOFF2, `display: swap`, self-hosted |
| CSV export | Built by hand, no library |

## 11. Key decisions and trade-offs

| ID | Decision | Why | Trade-off |
| --- | --- | --- | --- |
| D-01 | No backend in v1 | Fast, free, safe to demo with fake data | Nothing is really enforced. Not for real data |
| D-02 | Data store behind an interface | Real DB later means swapping one folder | A little extra code now |
| D-03 | localStorage for persistence | Simple, works offline | Per browser, about 5 MB, not secure |
| D-04 | BroadcastChannel for sync | Lets roles in separate tabs stay in sync with no server | Same browser only. Fallback to `storage` event |
| D-05 | Accountless fans | Faster registration, no password | No cross-device access in v1. Real version needs phone login |
| D-06 | Match chosen from a list, plus an Other match choice where the fan types venue and date | Fewer errors, ties to a stadium, still works when a fixture is missing | Needs a fixture list (placeholder now). Other-match rows have no stadium, so every organizer sees them |
| D-07 | Masked phones by default in tables and export | Privacy by design | Extra click for organizers |
| D-08 | Audit entries hold no phone numbers | Log cannot become a leak | Less detail for investigations |
| D-09 | Prisma, Postgres and Auth.js deferred to v2 | Goal is a client pitch | Rework needed, kept small by D-02 |
| D-10 | Client-side role guard | Enough for navigation | Not real authorization (see security.md) |
| D-11 | Theme choice stored on the device and applied before first paint | No flash, works offline | One small inline script |

## 12. How automated quality checks run

| When | What |
| --- | --- |
| On commit (husky, lint-staged) | Prettier, ESLint on changed files, copy lint on changed files |
| On pull request (GitHub Actions) | `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm knip`, `pnpm jscpd`, `pnpm lint:copy`, `pnpm build`, secret scan, dependency audit |
| On pull request (end to end) | Playwright suite with axe checks |
| Before release | Lighthouse run against the budgets above, release security checklist in security.md |

Limits for smells are in [code-standards.md](code-standards.md).
