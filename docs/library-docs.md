# Library docs

Status: Implemented demo 0.3. Last updated: 2026-11-30.

No versions are pinned yet because nothing is installed. When a library is installed (task P0-01 and later), write the exact version here in the same pull request. Do not guess versions from memory.

## Rules for adding a library

Before any `pnpm add`, add a row to the "Proposed" table below and answer all five questions.

1. **Need.** What can we not do cleanly with the browser, React or Next.js alone?
2. **Size.** What does it add to the bundle (gzip)? Check on bundlephobia or by building. Heavy libraries load on demand only.
3. **License.** MIT, Apache 2.0, BSD or ISC. Anything else needs the owner's approval.
4. **Maintenance.** Recent releases, open security issues, more than one maintainer if possible.
5. **Security.** Confirm the package is real (npm page, repo link, publish history, download count). Run `pnpm audit`. Check install scripts. See security.md section 9.

Approve by moving the row to the approved table with a version. An AI agent never adds a library on its own.

## Approved libraries (installed for v1)

| Area | Library | Version | Use | Why |
| --- | --- | --- | --- | --- |
| Framework | `next` | 16.4.6 | App Router, build, routing | Owner's main stack, Vercel fit |
| UI | `react`, `react-dom` | 19.1.10, 19.1.10 | Components | Required by Next.js |
| Language | `typescript` | 5.9.3 | Types | Strict mode |
| Styling | `tailwindcss` | 4.3.5 | Utility styles over tokens | Fast, small output |
| Validation | `zod` | 4.6.7 | Schemas for forms and stored data | One definition for types and checks |
| Forms | `react-hook-form`, `@hookform/resolvers` | 7.92.0, 7.0.6 | Form state and zod hookup | Small, accessible patterns |
| Icons | `lucide-react` | 1.73.0 | Icons | Tree-shakable, consistent |
| PWA | See LD-02 | decide at P0-04 | Service worker and caching | Offline support |
| Fonts | `next/font` (part of `next`) | with `next` | Archivo, Inter, JetBrains Mono, self-hosted | No extra package |
| Test | `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom` | 5.1.0, 5.1.0, 29.1.1, 16.3.3, 7.0.1 | Unit and component tests | Fast, simple |
| E2E | `@playwright/test`, `@axe-core/playwright` | 1.65.1, 4.14.0 | Browser tests and accessibility | Real browser checks |
| Lint | `eslint`, `eslint-plugin-sonarjs`, `prettier` | 10.15.0, 4.2.2, 3.10.1 | Style and smells | See code-standards.md |
| Dead code | `knip` | 6.45.1 | Unused files and exports | Smell gate |
| Duplicates | `jscpd` | 5.4.3 | Duplicate code | Smell gate |
| Scripts | `tsx` | 4.23.15 | Run TypeScript scripts | Simple |
| Git hooks | `husky`, `lint-staged` | 9.1.7, 17.6.1 | Pre-commit checks | Catch issues early |
| Seed data | None | built in | Deterministic, obviously fake rows | Generator in `src/data/seed.ts` |

## Usage notes and gotchas

- **Next.js and storage.** `localStorage` does not exist during server rendering. Read it in effects or via `useSyncExternalStore`.
- **React Hook Form with zod.** Use the same schema for the form and the service. Do not write a second set of rules.
- **Tailwind and tokens.** Map token variables into the Tailwind theme once. Do not scatter raw values.
- **Seed.** `src/data/seed.ts` produces deterministic, obviously fake rows and writes `seed.json` through `pnpm seed:generate`. The app imports the generated JSON.
- **Playwright.** Use role and label queries. Test split-screen with two pages in one browser context.
- **Service worker.** Cache the app shell and fonts. Never cache anything that holds data in a way that hides changes after a reset.
- **Dates.** Use `Intl.DateTimeFormat` with the user's locale and the East Africa time zone for match times. No date library in v1.
- **Fonts.** Load through `next/font` so they are self-hosted at build time. Three families. Archivo is a variable-width font: the `wdth` axis is loaded through `next/font`.
- **Theme.** Own small inline script, no library. See ui-tokens.md section 14.

## Library decisions

| ID | Question | Options | Decide at |
| --- | --- | --- | --- |
| LD-01 | Excel builder | Closed: no Excel library. Export is CSV, built by hand | Closed |
| LD-02 | PWA tooling | Closed: hand-written `public/sw.js` for the small v1 app | Closed |
| LD-03 | QR code | Closed: no QR code. The ticket uses a decorative stub without a scannable code | Closed |
| LD-04 | Store subscription | Closed: own `DataStore` and `useSyncExternalStore` | Closed |

For each decision, check the five questions above and write the result here.

## Banned libraries and alternatives

| Banned | Why | Use instead |
| --- | --- | --- |
| `moment` | Large and in maintenance mode | `Intl.DateTimeFormat` |
| `lodash` (full) | Large for what we use | Native array and object methods |
| `axios` | No network calls in v1 | `fetch` if ever needed |
| `next-pwa` | Check status before use. Prefer a maintained option | See LD-02 |
| `xlsx` from the npm registry | The registry copy has lagged behind and has had security advisories. Verify its current state before any use | See LD-01 |
| `jquery` | Not needed | React |
| CSS-in-JS runtimes (for example styled-components) | Runtime cost, conflicts with Tailwind | Tailwind plus tokens |
| Any analytics or tracking script | Privacy promise | Nothing |
| Any package suggested by an AI that you cannot find on npm with a real repo | May not exist or may be a look-alike | Verify first, or skip |
