# Project overview

Status: Draft 0.2. Last updated: 2026-11-30. Details live in [product-scope.md](product-scope.md).

## What the product is

PAMOJA Fan Register lets a fan register a match ticket and a phone number in under a minute. Match organizers get a dashboard to see registered fans, find one fast, send safety messages, and export lists for stewards and security teams.

Think of a school trip. Every parent writes a phone number on a card so teachers can call if a child gets lost. This is that card, for football fans.

The tournament is AFCON 2027, hosted by Kenya, Tanzania and Uganda. The date window is unverified: about 19 June to 17 July 2027. Confirm exact dates and the tournament name with CAF before any real use.

## The problem

Thousands of local and visiting fans attend matches in three countries. When something happens (an emergency, a lost child, a fixture change), organizers often have no quick way to reach the fans affected.

## Goals

1. Win client meetings. The demo must make an organizer or federation say "we want this".
2. Prove the flow end to end with fake data, with no backend.
3. Show privacy by design, not as a footnote.
4. Leave a clean path to a real build (Prisma, hosted Postgres, Auth.js, real SMS).

## Success criteria (measurable)

| Goal | Target |
| --- | --- |
| Fan registers a ticket | Under 60 seconds, 6 fields or fewer |
| 5 minute client demo | Runs start to finish with no restart and no dead clicks |
| Cross-tab broadcast | The fan tab shows the message within 1 second of "Send" in the organizer tab |
| Works on bad networks | After first visit, register form and tickets work offline |
| Speed | Register page first load under 200 KB JS (gzip), LCP under 2.5 s on throttled Slow 4G |
| Quality | Lighthouse Performance, Accessibility, Best Practices at 90 or higher |
| Privacy | Phone numbers masked everywhere by default, every reveal logged |

## Audience

- Fans (local and visiting) who attend matches.
- Organizers: stadium operations, security leads, stewards.
- Admins: the tournament operations team that manages orgs, stadiums and matches.
- Pitch audience: organizing committees, football federations, security firms, ticketing providers.

## Principles

1. Safety use only. No marketing, ever.
2. Under a minute for the fan.
3. Hidden by default. Showing a phone number is a deliberate, logged act.
4. Honest about being independent and unofficial. The footer says so on every screen.
5. Works on weak networks and mid-range Android phones.
6. Plain words in English and Swahili.
7. Every sensitive action leaves a trace.

## Core concepts

Registration, Match, Stadium, Organizer scope, Reveal, Broadcast, Incident, Sample data, Retention clock. Full definitions are in the glossary in product-scope.md.

## Features (short list)

Fan: register a ticket, phone code step, my tickets, delete my data, "I'm safe" and "I need help", English and Swahili.
Organizer: dashboard by stadium and country, find a fan by ticket code or phone, hidden phone with reveal, CSV export, broadcast messages, incident log.
Admin: manage orgs, stadiums, matches and users, audit log, retention countdown, reset data.
Shared: landing page where each role opens in its own tab (fan, organizer, admin), installable offline PWA, theme menu (Light, Dark, System).

## v1 scope and out of scope

In v1: everything above, with fake seeded data stored in the browser.

Out of v1: real SMS or WhatsApp, real login, real database, real ticket checks, payments, anything that claims to be official. See product-scope.md.

## Locked technical decisions

| Decision | Choice |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript strict |
| Styling | Tailwind with design tokens as CSS variables |
| Backend in v1 | None. Data layer behind an interface, backed by localStorage |
| Auth in v1 | One-tap role entry with three accounts (fan, organizer, admin). The session is kept per browser tab. Not real security |
| Cross-tab sync | BroadcastChannel, with `storage` event fallback |
| Phone verification in v1 | Fake code (any 6 digits) |
| PWA | Installable, offline app shell and register form |
| Theme | System (default), Light, Dark. Header switch, choice saved in the browser |
| Reference | `prototype/index.html` (it moves there from the repo root at P0-01) is the visual and behavior reference |
| Hosting | Vercel free tier |
| Package manager | pnpm |
| Tests | Vitest, Testing Library, Playwright |
| Later (v2, not built now) | Prisma, hosted Postgres, Auth.js, real SMS code |

## Map of all docs

See the table in [README.md](README.md).

## Reading order for AI agents

1. This file.
2. product-scope.md (what and why).
3. architecture.md and security.md (how, and what must never break).
4. project-structure.md (where things go).
5. build-plan.md (pick the next task by ID).
6. code-standards.md, development.md, library-docs.md.
7. ui-tokens.md, ui-rules.md, ui-registry.md, mobile.md (only for UI work).
8. progress-tracker.md (last; update it before you stop).

Rules for AI agents:

- Work on one task ID at a time. Do not start a task whose dependencies are not done.
- Never add a library that is not approved in library-docs.md. Propose it there first.
- Never use real personal data or real keys. Seed data is fake and must stay obviously fake.
- Do not invent APIs. If you are unsure a function or option exists, check the library docs or say so.
- Update docs in the same change as code (see README rules).
- Stop and ask when a task conflicts with security.md.

## Writing style rules

These apply to docs, UI copy, commit messages and code comments.

- Short sentences. Plain words. Write for a smart reader who is new to the topic.
- Say what a thing does, then why it exists.
- Use the same word for the same thing: "registration", "organizer", "broadcast". No synonyms.
- No em dashes. Use a period, a comma or a colon.
- Do not praise or hype. No claims you cannot back up.
- Do not repeat the heading in the first sentence. Do not summarize what you just said.

AI slop words and patterns to avoid:

- Words: delve, leverage, seamless, robust, cutting-edge, game-changer, unlock, empower, elevate, streamline, holistic, synergy, tapestry, landscape (as a metaphor), revolutionize, "in today's fast-paced world", "it is important to note".
- Patterns: "not just X, but Y"; lists of exactly three adjectives; rhetorical question headings; hedging every claim; emoji bullets; closing paragraphs that restate the section; filler transitions ("Moreover", "Furthermore").
- A script (task P0-07) scans src/ and docs/ for these and for em dashes.
