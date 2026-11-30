# Product scope

Status: Draft 0.2. Last updated: 2026-11-30. Short version: [project-overview.md](project-overview.md).

## 1. The problem

Thousands of local and visiting fans will attend matches across Kenya, Tanzania and Uganda. When something happens at a stadium (an emergency, a lost child, a fixture change), organizers often have no quick way to reach the fans affected.

Today the options are public address announcements, social media posts and word of mouth. None of them reach a specific group of people, and none leave a record.

## 2. The solution: PAMOJA Fan Register

Before the match, fans register in under a minute:

- Stadium and match date
- Their country
- Ticket code
- Phone number, with consent to be contacted

Organizers get a dashboard to:

- See registered fans by stadium and by country
- Find a fan instantly by ticket code or phone number
- Export the list as a CSV file for stewards and security teams

Data protection rules:

- Phone numbers stay hidden unless an organizer chooses to show one.
- Each ticket can only be registered once.
- Fans give clear consent. The consent text says the data is handled under Kenya's Data Protection Act 2019, Tanzania's Personal Data Protection Act 2022 and Uganda's Data Protection and Privacy Act 2019. Nobody has checked that claim yet. It needs legal review (see open questions).
- Data is used only for safety and is deleted 30 days after the tournament.

v1 is a demo. All data is fake and lives in the browser. The goal is to show clients how it works and feels.

## 3. Who it is for

| Role | Id | Who | Main need |
| --- | --- | --- | --- |
| Fan | `fan` | Local or visiting ticket holder | Register fast, stay in control of their data |
| Organizer | `org` | Stadium operations, security lead, steward lead | Reach the right fans, find one fan fast, keep a record |
| Admin | `admin` | Tournament operations team | Set up orgs, stadiums, matches, and check who accessed what |

Pitch audience: organizing committees, football federations, security firms, ticketing providers.

## 4. Principles

1. Safety use only. No marketing.
2. Under a minute for the fan.
3. Hidden by default. Showing a number is deliberate and logged.
4. Honest about being independent and unofficial.
5. Works on weak networks and mid-range Android phones.
6. Plain words in English and Swahili.
7. Every sensitive action leaves a trace.

## 5. Core concepts

See the glossary (section 14). The main ones: Registration, Match, Stadium, Organizer scope, Reveal, Broadcast, Incident, Sample data, Retention clock.

## 6. Features

Each feature has an ID. Build tasks in [build-plan.md](build-plan.md) point to these IDs.

### Fan

**F-01 Ticket registration**
- What: a short form with stadium, match, country, ticket code, phone number and a consent checkbox. A live ticket stub beside the form shows what will be saved.
- How it works: the fan picks a stadium, then a match from that stadium's fixtures. An "Other match" choice lets the fan type a venue and a date instead. The ticket code is cleaned (uppercase, spaces, underscores and symbols other than dash removed), then checked against a placeholder format: letters, numbers and dashes, 6 to 24 characters. The fan picks a country from the 3 host nations, 51 African countries or "Outside Africa". The phone is a country code plus the number, stored in international format (for example +256...). The code list is the 3 hosts, 51 African countries, 14 countries outside Africa and an "Other code" choice. The code follows the chosen country until the fan changes it. Consent is an unticked checkbox with plain text. A ticket code can only be registered once. On success the fan sees their ticket.
- Why: fewer typos, one ticket means one record, and consent is clear.

**F-02 Phone code step**
- What: the fan confirms the phone with a 6-digit code.
- How it works: in v1 any 6 digits are accepted and the screen does not say a code was sent. In a real build an SMS code is sent.
- Why: it shows the intended flow and closes the "register someone else's number" hole once real.

**F-03 My tickets and ticket card**
- What: a list of the fan's registrations and a ticket-style card for each.
- How it works: fans do not need an account in v1. Registrations belong to this device. The "Fan" role loads a persona with seeded tickets. The card shows stadium, date, ticket code and the phone number masked. It uses the ticket stub design from the prototype, with a DEMO mark and no QR code.
- Why: gives the fan proof it worked and a place to manage it.

**F-04 Delete my data**
- What: a fan can delete one registration or all of theirs, which also withdraws consent.
- How it works: confirm dialog, then the record is removed and an audit entry is written (no phone number in the entry). The ticket code becomes free again.
- Why: control for the fan. The privacy promise has to be real.

**F-05 "I'm safe" and "I need help"**
- What: two buttons on a ticket. "I need help" asks for a reason (medical, lost child, unsafe crowd, other).
- How it works: "I'm safe" stores a check-in on the registration. "I need help" creates an incident for the organizers of that stadium. They see it on the incidents list.
- Why: the fan gets something back, which is the missing reason to register at all.

**F-06 English and Swahili**
- What: a language toggle on every screen.
- How it works: all text comes from two dictionaries. The choice is remembered on the device.
- Why: the audience is East African. Swahili text needs review by a native speaker before any pitch.

### Organizer

**F-08 Organizer dashboard**
- What: counts of registered fans by stadium, by match and by country.
- How it works: four stat tiles (Registered, Today, Countries, Stadiums) plus bars by stadium and by country, up to 10 bars and then Other, with a text summary. Filters for stadium, match and country. An organizer only sees the stadiums assigned to their organization, plus an Unassigned bucket: fans who chose Other match. Admin and every organizer can see the Unassigned bucket.
- Why: answers "who is coming and from where" in one glance.

**F-09 Find a fan**
- What: one search box that takes a ticket code or a phone number.
- How it works: a full or partial ticket code, or the last 3 or more digits of a phone number. Results show masked phone. Each search is written to the audit log (the query is not stored in plain text, only its type).
- Why: when something happens, speed matters.

**F-10 Hidden phone and reveal**
- What: phone numbers appear masked: the country code the fan chose, the first digit, asterisks, then the last 3 digits (for example `+256 7** *** 001`). An organizer can reveal one. A Copy button shows while the number is revealed.
- How it works: click Reveal, confirm, optionally give a reason. The number shows for 30 seconds, then hides again. Each reveal writes an audit entry with who, which registration and when.
- Why: limits exposure and deters casual browsing.

**F-11 CSV export**
- What: export the filtered list to a CSV file for stewards and security teams.
- How it works: default export has masked phones. "Include full phone numbers" needs a confirm dialog and a reason, and is logged. Cells that start with `=`, `+`, `-` or `@` are neutralized so Excel does not run them as formulas. The file has 8 columns: ticket code, stadium, host country, match date, fan country, phone, consent, registered at (UTC).
- Why: teams on the ground need lists. The risky version should be harder to do than the safe one.

**F-12 Broadcast messages**
- What: send a message to registered fans of a match or stadium.
- How it works: pick a template (for example "Gate C is closed, please use Gate D") or write one. Choose the audience (stadium, match, optional country). A confirm dialog shows the recipient count. On send, a phone mockup previews the message and delivery status moves from queued to sent to delivered, with a few simulated failures. No real SMS is sent. Fans see the message in a Messages list and a toast, live across tabs and windows.
- Why: this is the core value to organizers.

**F-13 Incident log**
- What: a list of incidents (fan help requests and organizer-created ones).
- How it works: statuses are open, acknowledged, closed. Organizers can add a note.
- Why: a record of what happened and who acted.

### Admin

**F-14 Manage orgs, stadiums, matches, users**
- What: tables with simple edit forms.
- How it works: admin can edit names, assign stadiums to an org, add or disable users, edit match status (scheduled, live, finished, changed).
- Why: shows the setup story clients ask about.

**F-15 Audit log**
- What: a filterable list of sensitive actions.
- How it works: admin sees all entries, organizers see their own organization's. Entries cannot be edited in the UI.
- Why: accountability. It is also a strong pitch point.

**F-16 Retention clock**
- What: a countdown to the purge date (30 days after the tournament ends) and a "Simulate purge" button.
- How it works: the end date comes from an env value (default 2027-07-17), so the purge date shows as 2027-08-16. The button removes all registrations and writes an audit entry.
- Why: makes the deletion promise visible.

### Shared

**F-07 Role entry from the landing page**
- What: the landing page has one card per role: Fan, Organizer, Admin. There is one organizer account that sees all stadiums.
- How it works: each card is a link that opens that role in a new tab. The link carries `?as=<role>`, which signs that tab in once and is then removed from the address. The session is kept per tab, so all three roles can run side by side. Sign out, or the Home button in the header, goes back to the landing page. There is no role dropdown. It is not real security (see [security.md](security.md)).
- Why: no typing, and each role can be shown next to the others.

**F-17 Roles side by side in tabs**
- What: open the fan, organizer and admin roles in separate browser tabs and watch them change together.
- How it works: the tabs share the data store and stay in sync through the browser event bus. When the organizer sends a broadcast, the fan tab shows it at once. There is no separate demo page.
- Why: this is the moment clients remember.

**F-18 Installable, offline PWA**
- What: install to the home screen, open offline.
- How it works: the app shell and the register form are cached. Offline changes are saved locally and a banner says so.
- Why: stadium networks are weak.

**F-19 Reset data**
- What: a button that restores the seed data.
- How it works: clears local data, reloads the seed file, writes an audit entry.
- Why: a clean start before every pitch.

**F-20 Theme switch**
- What: choose System, Light or Dark.
- How it works: a three-way control in the header on every screen. The choice is saved on the device. The default is System. It is applied before first paint, so the page does not flash.
- Why: fans read the screen in bright sun and at night.

## 7. Quality checks (part of the product)

| ID | Check | How |
| --- | --- | --- |
| Q-01 | AI slop in copy and docs | `pnpm lint:copy` scans src/ and docs/ for banned words and em dashes |
| Q-02 | Code smells | ESLint with complexity rules, knip for unused code, jscpd for duplicates (limits in [code-standards.md](code-standards.md)) |
| Q-03 | Accessibility and contrast | axe checks in Playwright, contrast check on tokens |
| Q-04 | Docs health | script checks links and that every file in the tree is listed in project-structure.md |
| Q-05 | Security checks | secret scan, dependency audit, CSP check (see [security.md](security.md)) |

## 8. Integrations

None in v1. Candidates for later:

| Integration | Purpose | Status |
| --- | --- | --- |
| Ticketing system API | Verify ticket codes | Not available. Needs partner |
| SMS gateway (for example Africa's Talking or Twilio) | Phone codes and broadcasts | Not chosen |
| WhatsApp Business | Richer messages | Not chosen. Needs approval |
| Official CAF or host systems | Fixtures, stadium list | Not available. Placeholders in v1 |

## 9. Out of scope

- Real SMS, WhatsApp or push delivery
- Real accounts, passwords or real phone verification
- A real database or server
- Verifying tickets against a real ticketing system
- Payments, ticket sales or resale
- Marketing, ads or analytics on fans
- Anything that presents the app as an official CAF or AFCON 2027 tool
- Native iOS or Android apps
- Fan location tracking

## 10. Roadmap

| Version | What | Notes |
| --- | --- | --- |
| v1 (now) | Demo-only PWA with all features above | About 6.25 working days |
| v1.1 | Optional gate or zone field and broadcast targeting by gate. Native Swahili review. WhatsApp message preview | Stretch |
| v2 | Real backend: Prisma, hosted Postgres, Auth.js, real SMS codes, server-side checks, rate limits | Only after legal review |
| v3 | Pilot at one real match with an organizer partner | Needs partner and approvals |

## 11. Risks

| Risk | Impact | Response |
| --- | --- | --- |
| Anyone can register any phone number (no verification) | Harassment, junk data | Phone code step in v1 demo; real SMS in v2 |
| Fake or duplicate ticket codes | Bad data | One ticket, one record; real ticket check needs partner |
| First person to type a code "owns" it | Squatting | Real ticket check and phone code in v2 |
| Privacy claims not backed by controls | Legal and trust damage | Consent text says "handled under" these laws (Blair's choice). Legal review before any real use |
| Phone, stadium and date together reveal where a person will be | Stalking risk | Masking, reveal logging, retention limit |
| Stadium networks fail and SMS is late | Messages arrive too late | Offline-first form; plan multiple channels later |
| Organizers have no real process for using the tool | Tool unused | Pitch with a simple playbook; pilot |
| Unofficial tool, official bodies may build their own | No adoption | Position as a pilot-ready layer; find a partner early |
| Using the Pamoja and AFCON names | Brand and trademark issue | Clear "independent prototype" notice; ask before commercial use |
| Group tickets (one buyer, many fans) | Wrong people reached | Group registration is on the later list |

## 12. Open questions

1. Which law firm or adviser reviews data handling for each country? Who is the data controller?
2. What is the real ticket code format? Who can verify codes?
3. Which stadium and fixture list is final? v1 uses placeholders.
4. Should CSV export ever include full phone numbers, and who approves that? (v1: yes, with a reason, logged.)
5. Do organizers want gate or zone targeting in v1.1?
6. Who reviews the Swahili text?
7. Which SMS or WhatsApp provider fits East African coverage and cost?
8. Should a fan be able to re-register a ticket after deleting it? (v1: yes, the code becomes free.)

## 13. Benchmarks and targets

No market benchmarks have been gathered for this idea. Do not quote any in the pitch until they are. Targets for the demo itself:

| Measure | Target |
| --- | --- |
| Registration time (6 fields) | Under 60 seconds |
| Fan search result | Under 300 ms with 60 seeded fans |
| Broadcast on fan screen | Under 1 second in split-screen mode |
| Register page first load JS | Under 200 KB gzip |
| LCP on Slow 4G throttling | Under 2.5 s |
| Lighthouse (Performance, Accessibility, Best Practices, PWA installable) | 90 or higher, installable |

To collect in a real pilot: registration rate per ticket sold, time to reach a target group, share of messages delivered, organizer time saved per incident.

## 14. Glossary

| Term | Meaning |
| --- | --- |
| Registration | One ticket code linked to one phone number, one match, one consent |
| Match | A scheduled game at a stadium |
| Stadium | A venue in Kenya, Tanzania or Uganda. v1 names are placeholders |
| Organizer scope | The stadiums an organization is allowed to see |
| Reveal | Showing a masked phone number on purpose. Logged |
| Broadcast | A message sent to a group of registered fans |
| Incident | A recorded event: a fan help request or organizer note |
| Sample data | v1 behavior: seeded data kept in the browser, no server, no real messages |
| Retention clock | The 30 day countdown after the tournament ends |
| Masking | Showing part of a value, for example `+256 7** *** 001` |
| PWA | A website that installs like an app and works offline |
| Audit log | A list of who did what to which record, and when |
| OTP | One-time code sent to a phone to prove it is the user's |
| Other match | A fan typed a venue and date because the fixture was not in the list. The registration has no stadium or match record |
| Unassigned | The bucket of registrations with an Other match. Admin and every organizer can see it |
