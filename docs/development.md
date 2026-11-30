# Development

Status: Implemented demo 0.3. Last updated: 2026-11-30. Commands below run in the current repository.

## Required tools

| Tool | Notes |
| --- | --- |
| Node.js | Version in `.nvmrc` (use the current LTS) |
| pnpm | Via Corepack: `corepack enable` |
| Git | Any recent version |
| Chrome or Edge | For DevTools, Lighthouse and PWA testing |
| A real Android phone | For the final device test (task P5-06) |
| gitleaks | Secret scanning (also runs in CI) |

## First-time setup

```bash
git clone https://github.com/juliesuarez/PAMOJA.git
cd PAMOJA
corepack enable
pnpm install
pnpm seed:generate
pnpm dev
```

Open http://localhost:3000.

## Workspace layout

Single app. See [project-structure.md](project-structure.md). The reference prototype is `prototype/index.html`; the root copy keeps the existing GitHub Pages demo live. It needs no build: open the file in a browser. Its fonts load from Google Fonts, so it needs a network connection.

## Dev mode

- `pnpm dev` starts Next.js. Data is stored in your browser's localStorage for `localhost:3000`.
- Use two or three tabs, one per role (open them from the landing page), to test cross-tab sync.
- Use a private window to test a clean first visit.
- The service worker is off in dev by default so it does not hide changes. Test it with a production build (see below).

## Environment variables

| Name | Example | Meaning |
| --- | --- | --- |
| `NEXT_PUBLIC_TOURNAMENT_END_DATE` | `2027-07-17` | Used for the retention clock. Confirm with CAF |

All of these are visible in the browser. There are no secrets in v1.

## Safe handling of real keys and services in dev

- v1 has no keys. If you add any service later, put its keys in `.env.local` (ignored by Git), never in code, and never in a `NEXT_PUBLIC_` variable.
- Use provider sandbox keys, never production keys, on a laptop.
- Never type a real person's phone number into the app, even in dev.
- Do not give AI agents any key, token or production access.
- If a key is ever committed: revoke it first, then clean the history.

## Everyday commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build locally |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier write |
| `pnpm test` | Unit and component tests |
| `pnpm test:coverage` | Tests with coverage |
| `pnpm test:e2e` | Playwright tests |
| `pnpm knip` | Unused code check |
| `pnpm jscpd` | Duplicate code check |
| `pnpm lint:copy` | Banned words and em dash check |
| `pnpm check:docs` | Doc links and structure check |
| `pnpm check:contrast` | Token contrast check |
| `pnpm seed:generate` | Rebuild `src/data/seed.json` |
| `pnpm check` | Everything above except e2e. Run before every pull request |

## Testing notes

- Unit tests use `MemoryStore` and a fixed clock.
- E2E tests start from a fresh browser context and a known seed.
- To test offline: DevTools, Network tab, choose Offline, reload a page you already visited.
- To test a weak network: choose Slow 4G in DevTools and use a mid-range mobile profile.
- To test roles side by side: on `/`, click each role card. Each opens in its own tab with its own session.

## Production builds

```bash
pnpm build
pnpm start
```

Test the service worker and install prompt here, not in dev. Run Lighthouse in an incognito window.

## Targets

- Hosting target: Vercel with a Next.js server build because root `middleware.ts` sets response headers. The root `index.html` keeps the GitHub Pages prototype available until deployment. This app cannot use a static export while middleware is required.
- Browsers: current and previous version of Chrome, Edge, Firefox, Safari (including iOS Safari), and Samsung Internet.
- Devices: mid-range Android phones first. Minimum width 360 px.

## Signing, versions and release steps

- Versions follow semver. Pre-pitch builds are `0.x`.
- Tags are signed: `git tag -s v0.1.0 -m "Pitch demo"`.
- Release steps:
  1. All tasks for the milestone are done in progress-tracker.md.
  2. `pnpm check` and `pnpm test:e2e` pass.
  3. Run the release security checklist in [security.md](security.md) section 13.
  4. Run Lighthouse against the budgets in architecture.md.
  5. Update the changelog and the doc changes log.
  6. Tag, push, let CI deploy.
  7. Smoke test the public URL on a real phone.

## Troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Old screen after a code change on the production build | Service worker cache | DevTools, Application, Service Workers, Unregister, then hard reload |
| "The saved data could not be read" | Stored data failed schema check | Use "Reset data" or clear site data |
| Hydration mismatch warning | Reading `localStorage` during render | Read in an effect or through the store subscription |
| Split-screen views do not sync | Different browsers, private windows or blocked storage | Use two tabs in the same normal window |
| Install prompt does not appear | Not on HTTPS, already installed, or browser does not support it | Use the production URL. On iOS, use Share, then Add to Home Screen |
| `pnpm install` fails on a dependency | Network or registry problem | Retry. Check the package exists and the name is right before adding anything new |
| Export opens with weird cells in Excel | Formula-like text | Check the cell safety helper and its test |
