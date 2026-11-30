# PAMOJA Fan Register: project docs

PAMOJA Fan Register is a PWA where fans at AFCON 2027 matches in Kenya, Tanzania and Uganda register a ticket and a phone number, so match organizers can reach them quickly if something happens at a stadium.

It is an independent prototype. It is not an official CAF or AFCON 2027 tool. In v1 nothing is sent anywhere: all data is fake and stays in the browser.

Status: Implemented demo 0.3. Last updated: 2026-11-30.

## What is in this folder

| Doc | The question it answers |
| --- | --- |
| [README.md](README.md) | Where do I start, and how do I keep these docs true? |
| [project-overview.md](project-overview.md) | What is this product, in two minutes? |
| [product-scope.md](product-scope.md) | What exactly are we building, why, and what are we not building? |
| [architecture.md](architecture.md) | How is the system built and how does data move? |
| [security.md](security.md) | How are users and their data kept safe, and what does v1 not protect? |
| [project-structure.md](project-structure.md) | Which folders and files exist, and what is each for? |
| [build-plan.md](build-plan.md) | What do we build, in what order, and when is each piece done? |
| [code-standards.md](code-standards.md) | How is code written and reviewed here? |
| [development.md](development.md) | How do I run, test and build it? |
| [library-docs.md](library-docs.md) | Which libraries are allowed, and how do I add one? |
| [ui-tokens.md](ui-tokens.md) | What are the exact colors, fonts, spacing and other design values? |
| [ui-rules.md](ui-rules.md) | How should screens look, read and behave? |
| [ui-registry.md](ui-registry.md) | Which UI components exist, and what are their props and states? |
| [mobile.md](mobile.md) | How does the phone experience work (PWA, offline, install)? |
| [progress-tracker.md](progress-tracker.md) | Where are we right now? |

## Reading order

Short on time: project-overview.md, then product-scope.md, then build-plan.md.

Full order:

1. project-overview.md
2. product-scope.md
3. architecture.md
4. security.md
5. project-structure.md
6. build-plan.md
7. code-standards.md
8. development.md
9. library-docs.md
10. ui-tokens.md, ui-rules.md, ui-registry.md
11. mobile.md
12. progress-tracker.md (read last, update always)

AI agents follow the order in "Reading order for AI agents" in project-overview.md.

## Rules for keeping docs up to date

1. One fact lives in one doc. Other docs link to it instead of copying it.
2. Change code and docs in the same pull request.
3. Update progress-tracker.md at the end of every work session.
4. If a doc and the code disagree, fix one of them the same day. Never leave both.
5. Adding something? Update the matching doc first:
   - New library: library-docs.md
   - New component: ui-registry.md
   - New file or folder: project-structure.md
   - New design value: ui-tokens.md
   - Anything touching data, access or secrets: security.md
6. Log every doc change in the "Doc changes log" in progress-tracker.md.
7. Docs follow the writing style rules in project-overview.md.
