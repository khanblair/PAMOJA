# UI rules

Status: Draft 0.2. Last updated: 2026-11-30. Values: [ui-tokens.md](ui-tokens.md). Components: [ui-registry.md](ui-registry.md). Phone specifics: [mobile.md](mobile.md).

## 1. Core rules

1. One main action per screen. It is the brand-colored button.
2. Phone numbers are masked wherever they appear, unless the user just revealed one.
3. Risky actions ask first, say what will happen, and name the button after the action ("Reveal number", not "OK").
4. Every state is designed: loading, empty, error, success, offline.
5. Use tokens only. No new colors, sizes or shadows in a component.
6. Text comes from the dictionaries. No hard-coded strings in components.
7. The independence note in the footer is always reachable. There is no demo banner.
8. Design at 360 px first, then enlarge.
9. Every screen works at the six device test sizes in both orientations (ui-tokens.md section 10).
10. The header has the theme icon menu (Light, Dark, System) and a Home button on every app screen.
11. Use the shared components: `Select` for every dropdown (never a native `select`), `DatePicker` and `DateTimePicker` for dates, `DataTable` or `PaginatedList` for every list and table (10 rows by default, then 25, 50, 100).

## 2. Layout

- Fan register: wide (max 1040 px), the ticket stub beside the form, above it below 768 px. Other fan screens: one column.
- Org and admin: navigation by device class (section 10). Content max 1120 px.
- Page structure: header (56 px), page title, optional filter bar, content, footer notice.
- Spacing uses the scale in ui-tokens.md. Group related items with `--space-2`, separate sections with `--space-8`.
- Tables become stacked cards below `md`.

## 3. Rules per view

### Fan: register

- Fields in this order: stadium, match, country, ticket code, phone, consent. Six items, one screen.
- Match is a fixture list for the chosen stadium, with an "Other match" choice that shows a venue field and a date field.
- A live ticket stub shows ticket code, phone, stadium and date as the fan types.
- Each field has a visible label (not only a placeholder) and a one-line hint where needed.
- Errors show under the field in plain words, with an icon. The first error gets focus on submit.
- The submit button is full width: "Register my ticket".
- The data notice sits right under the consent checkbox, not hidden in a link.
- After success: the ticket stub with the saved values, then "Register another ticket".

### Fan: phone code

- One 6-digit field with a numeric keyboard. The screen does not say that a code was sent.
- A "Change number" button.

### Fan: ticket detail

- Ticket card on top. Below it, "I'm safe" (brand) and "I need help" (danger) as two equal large buttons. "I need help" opens a reason sheet, then confirms.
- "Delete this registration" is a text button at the bottom, danger color, with confirm.

### Org: dashboard

- Filters first (stadium, match, country), then four stat tiles (Registered, Today, Countries, Stadiums), then bars by stadium and by country, up to 10 each plus Other, with a text summary. An "Unassigned" note shows how many fans chose Other match.
- Empty state when the filter finds no one: say so, offer "Clear filters".

### Org: fans

- Search box on top: "Find by ticket code or phone number".
- Table columns: ticket code, match, country, phone (masked), status, action (Reveal).
- Export button sits at the right of the filter bar. It opens the export dialog.

### Org: broadcasts

- Left: composer (template picker, audience, text with character count, preview). Right: phone preview and history.
- Send button shows the recipient count: "Send to 42 fans".

### Org: incidents

- Open incidents first. Each row: kind, stadium, time, status, note. Status change with a segmented control.

### Admin

- Plain tables with an edit dialog. Retention page: a large countdown with the purge date, then the "Simulate purge" danger button.

### Roles in tabs

- Each role card on the landing page opens that role in a new tab. The session is kept per tab, so fan, organizer and admin can run side by side. The tabs update together.

## 4. Key element anatomy

**Ticket (stub design)**
- Header "ADMIT ONE" in the display font, with "ONE" in `--accent` (in dark, `--on-brand`). Rows for ticket code, contact (masked phone), stadium and date, in `--font-mono`. A dashed tear line with two side notches. A decorative barcode pattern: not scannable, not a QR code.
- One component serves the live preview, the saved ticket and My tickets.

**Phone cell**
- Masked text plus a "Reveal" button. After reveal: full number, a small countdown ring, a "Copy" button and a "Hide now" button. Masked text has an accessible label such as "phone number hidden, ends in 678".

**Confirm dialog**
- Title says the action. Body says what changes and who can see it. Primary button repeats the action. Secondary is "Cancel". The primary button is not focused first for danger actions; Cancel is.

**Status badge**
- Icon, word, soft background. Never color only.

**Toast**
- Short, one sentence, 4 seconds, can be dismissed. Errors that need action use a banner, not a toast.

## 5. Interactions

| Action | Confirmation | Extra |
| --- | --- | --- |
| Reveal phone | Dialog with optional reason | Auto hides after 30 seconds. Audit entry |
| Export (masked) | Simple dialog with row count | Audit entry |
| Export with full numbers | Dialog with warning, required reason, checkbox "I need this for safety work" | Audit entry |
| Send broadcast | Dialog showing recipient count and the final text | Audit entry |
| Delete registration | Dialog, Cancel focused first | Audit entry |
| Simulate purge | Dialog, type the word `PURGE` to enable | Audit entry |
| Reset data | Dialog, Cancel focused first | Audit entry |
| Sign out or switch role | None | Audit entry |

## 6. Feedback states

| State | Rule |
| --- | --- |
| Loading | Skeleton shapes that match the content. No spinner longer than 1 second without a label |
| Empty | One sentence, one next step |
| Error | Say what went wrong and what to do. No codes shown to fans |
| Success | Show the result itself (ticket card), plus a short toast |
| Offline | Banner at top: "You are offline. Changes are saved on this phone." Disappears when back online |
| Saving | Button shows "Saving..." and is disabled |

## 7. Writing rules

- Plain words, short sentences. Reading level of a 12-year-old.
- Say "ticket code", not "identifier". Say "organizers", not "authorized personnel".
- Buttons are verbs: "Register my ticket", "Send to 42 fans".
- Error pattern: what happened, then what to do. "That ticket code is already registered. Check the code on your ticket."
- English and Swahili must carry the same meaning and the same politeness level. Swahili needs a native review (task S-04).
- Style rules and banned words: project-overview.md.
- No jokes, no exclamation marks in safety flows.

## 8. Accessibility

Target: WCAG 2.2 AA.

- All functions work with a keyboard. Visible focus. Logical focus order. Dialogs trap focus and return it on close.
- Touch targets at least 48 px, with 8 px between them.
- Every input has a programmatic label. Errors are linked with `aria-describedby` and announced.
- Use real elements: `button`, `a`, `table`, `label`. No clickable `div`.
- Color is never the only signal.
- Live updates (new broadcast, new incident) use `aria-live="polite"`. Help requests use `assertive` on the organizer side.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Text resizes to 200 percent without loss. No text in images.
- Set the `lang` attribute to the chosen language.
- The theme menu is an icon button that opens three radio items. The button and the items have text labels. Custom dropdowns follow the listbox pattern and date pickers the dialog grid pattern, both with full keyboard support.

## 9. Performance

- No images except icons. Use SVG.
- Do not block first paint on fonts (`display: swap`).
- Every list and table paginates: 10 rows by default, then 25, 50 and 100.
- Heavy dialogs and the export builder load on demand.
- Animations use `transform` and `opacity` only.

## 10. Responsive layouts and navigation

Test sizes and the landscape phone rule are in ui-tokens.md section 10.

| Width | Fan | Org and admin |
| --- | --- | --- |
| Phone: under 768 px, or landscape and height under 500 px | Bottom tabs, at most 5 (admin has "More" for the rest). Tables as cards. Full-width buttons | Same as fan |
| 768 to 1023 px | 72 px icon rail. Links keep an accessible name and a tooltip | Same as fan. Tables with horizontal scroll |
| 1024 px and up | 240 px sidebar with the role name. Content max 1040 px on form pages | 240 px sidebar. Content max 1120 px |

The app header is 60 px and sticky. It holds the logo (home link), a Home button, the theme icon menu and Sign out. Install shows there when the browser offers it. The bottom tab bar is 56 px high. The landing page (`/`) has its own header and footer and no sidebar.

## 11. Do and don't

| Do | Don't |
| --- | --- |
| "Reveal number" on the button | "OK" or "Yes" |
| Show the masked number `+256 7** *** 001` | Show a full number in a table |
| One brand-colored button per screen | Three equally loud buttons |
| Soft red background plus icon plus word for errors | Red text alone |
| Keep the independence note in the footer | Remove it |
| "Gate C is closed. Please use Gate D." | "Attention valued guests: ingress via Gate C has been temporarily suspended!" |

## 12. AI slop checklist (visuals and copy)

Before merging any UI change, answer no to every line:

- [ ] Purple or violet gradient, glass blur, or neon glow?
- [ ] Decorative blobs, stock illustration or a hero image that says nothing?
- [ ] Emoji used as icons or bullets?
- [ ] Every element the same big radius and the same soft shadow?
- [ ] Cards nested inside cards?
- [ ] Headings like "Everything you need, all in one place"?
- [ ] Banned words from project-overview.md in any text?
- [ ] An em dash anywhere?
- [ ] Lorem ipsum or placeholder text left in?
- [ ] Fake testimonials, fake logos or invented statistics?
- [ ] Copy that repeats the heading, or a closing line that restates the section?
