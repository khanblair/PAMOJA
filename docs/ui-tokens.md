# UI tokens

Status: Draft 0.2. Last updated: 2026-11-30. These are the only design values allowed in the app. Rules for using them: [ui-rules.md](ui-rules.md). Components: [ui-registry.md](ui-registry.md). Section 15 maps the prototype's names to these.

Contrast ratios below are computed from the hex values (WCAG 2.2 formula). The script `pnpm check:contrast` (task P0-03) is the source of truth. If it disagrees with this file, fix the value and update this file.

## 1. Design direction

The look is matchday paper: a pale green-grey page, pitch green, a gold highlight, dark green-black text. Headings use a condensed face like stadium signage. The ticket has a notch and a dashed tear line, like a real ticket. The values come from the prototype `index.html`, with four contrast fixes.

Avoid: purple or blue-violet gradients, glassmorphism, decorative blobs, stock illustrations, emoji as icons, shadows on everything, cards inside cards, the same large radius on every element.

## 2. Colors

Names follow the roles in the name map in section 15. Contrast is stated against the page `--bg` unless noted.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#F1F4F0` | `#0D1411` | Page background |
| `--surface` | `#FFFFFF` | `#15201B` | Cards, dialogs, inputs |
| `--surface-muted` | `#E7ECE8` | `#1B2822` | Table headers, subtle blocks, selected tab track |
| `--ink` | `#13201A` | `#E5EEE9` | Main text (15.2:1 light, 15.8:1 dark) |
| `--ink-muted` | `#55665D` | `#93A59B` | Secondary text (5.5:1 light, 7.2:1 dark) |
| `--border` | `#D2DBD5` | `#2B3A33` | Decorative dividers only |
| `--border-strong` | `#7A8780` | `#6F8278` | Input and control borders (3.75:1 light, 4.1:1 dark, on `--surface`) |
| `--brand` | `#0B6B4F` | `#3DBE8C` | Primary buttons, links, active states, focus ring (5.9:1 light, 8.0:1 dark) |
| `--on-brand` | `#FFFFFF` | `#04120C` | Text and icons on `--brand` (6.5:1 light, 8.2:1 dark) |
| `--brand-soft` | `#DCEEE6` | `#173A2D` | Soft green backgrounds (success, "delivered") |
| `--accent` | `#F4C430` | `#F2C744` | Ticket stub highlight. Never text on light backgrounds (1.5:1) |
| `--info` | `#1F5FA8` | `#8DBBF0` | Info text and icons on `--info-soft` (5.5:1 light, 7.5:1 dark) |
| `--info-soft` | `#E4EEF9` | `#17283D` | Info backgrounds |
| `--warning` | `#8A5A00` | `#F2C744` | Warning text and icons on `--warning-soft` (5.2:1 light, 8.1:1 dark) |
| `--warning-soft` | `#FBF0CF` | `#3A3014` | Warning backgrounds (reveal, full export) |
| `--danger` | `#B42318` | `#F7806F` | Destructive buttons, errors, help requests (6.6:1 on `--surface` in both themes) |
| `--on-danger` | `#FFFFFF` | `#15201B` | Text on solid `--danger` (6.6:1 both themes) |
| `--danger-soft` | `#FCE6E3` | `#3D1D19` | Error and danger backgrounds |

There is no hover token. Hover on a filled button uses `filter: brightness(1.08)`.

### Risk and danger states

| State | Used for | Look |
| --- | --- | --- |
| Caution | Reveal phone, export with full numbers, send broadcast | `--warning` text and icon on `--warning-soft`, plus a text label |
| Danger | Delete my data, purge, reset data, "I need help" | `--danger` solid button or `--danger` text on `--danger-soft` |
| Safe | "I'm safe", delivered, closed | `--brand` on `--brand-soft` |
| Info | Sample data notice, offline notice, status hints | `--info` on `--info-soft` |
| Neutral | Queued, scheduled | `--ink-muted` on `--surface-muted` |

Never use color alone. Every state has an icon and a word.

### Contrast rules

- Body text: at least 4.5:1. Large text (24 px, or 18.66 px bold): at least 3:1.
- Controls, icons that carry meaning, focus rings, input borders: at least 3:1 against what is behind them.
- Do not put `--accent` text on `--bg` or white. On `--brand` it passes only as large text in the light theme (3.96:1), so in the dark theme use `--on-brand`.
- Test all three theme settings (System, Light, Dark). Test with a grayscale filter.

## 3. Typography

| Role | Font | Weights | Notes |
| --- | --- | --- | --- |
| Display (headings, ticket labels, big numbers) | Archivo, variable width | 500 to 800 | Used condensed: `font-stretch` 70% (ticket labels), 80% (stat numbers), 82% (headings). Page title 800, section headings 750. Uppercase for short labels only |
| Body and UI | Inter | 400, 500, 600 | |
| Codes | JetBrains Mono | 500, 600 | Ticket codes, phone numbers, counts, dates in tables |
| Fallbacks | Display: `"Arial Narrow", system-ui, sans-serif`. Body: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Codes: `ui-monospace, "Cascadia Mono", Consolas, monospace` | | Used while fonts load and if they fail |

Tokens: `--font-display`, `--font-body`, `--font-mono`. All three are open-license Google Fonts. Load through `next/font` so they are self-hosted. WOFF2 only, Latin subset, `display: swap`. Swahili uses the Latin alphabet. Archivo loads the `wdth` axis through `next/font` (`axes: ["wdth"]`).

| Token | Size | Line height | Use |
| --- | --- | --- | --- |
| `--text-xs` | 12 px | 16 px | Captions, eyebrow labels, table meta. Never for required info |
| `--text-sm` | 14 px | 20 px | Secondary text, table cells, hints |
| `--text-base` | 16 px | 24 px | Body and inputs (16 px stops iOS zoom on focus) |
| `--text-lg` | 18 px | 28 px | Lead text |
| `--text-xl` | 20 px | 28 px | Section headings, panel titles |
| `--text-2xl` | 24 px | 30 px | Page headings, ticket stub header |
| `--text-3xl` | 30 px | 36 px | Page title on phones |
| `--text-4xl` | 36 px | 40 px | Page title from 768 px, big stat numbers |

Ticket codes and phone numbers: `--font-mono`, `font-variant-numeric: tabular-nums`, letter spacing `0.06em` for codes.

## 4. Spacing

Base unit 4 px. Use only these: `--space-1` 4, `--space-2` 8, `--space-3` 12, `--space-4` 16, `--space-5` 20, `--space-6` 24, `--space-8` 32, `--space-10` 40, `--space-12` 48, `--space-16` 64.

## 5. Radius

| Token | Value | Use |
| --- | --- | --- |
| `--radius-sm` | 6 px | Badges, small buttons |
| `--radius-md` | 10 px | Inputs, buttons, tabs, stat tiles, panels |
| `--radius-lg` | 16 px | Ticket, dialogs |
| `--radius-full` | 999 px | Pills, avatars, chips |

## 6. Borders and elevation

| Token | Value |
| --- | --- |
| `--border-width` | 1 px (1.5 px for inputs and ghost buttons, 2 px for emphasis, selected and the dashed tear line) |
| `--elev-0` | none |
| `--elev-1` | `0 1px 2px rgb(20 32 27 / 0.08)` |
| `--elev-2` | `0 4px 12px rgb(20 32 27 / 0.12)` |
| `--elev-3` | `0 12px 32px rgb(20 32 27 / 0.18)` (dialogs only) |

In the dark theme use the same offsets with `rgb(0 0 0 / 0.4)`. Prefer borders over shadows: stat tiles and panels get a 1 px `--border`. Use `--elev-1` on the ticket and sticky bars. Use `--elev-3` only for dialogs.

## 7. Focus

Every interactive element has a visible focus ring: `outline: 3px solid var(--brand); outline-offset: 2px;`. On a `--brand` background use `--on-brand`. Inputs also set `border-color: var(--brand)` on focus. Never remove outlines without a replacement.

## 8. Motion

| Token | Value |
| --- | --- |
| `--dur-fast` | 100 ms |
| `--dur-base` | 200 ms |
| `--dur-slow` | 300 ms |
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` |

Motion has a job: show a state change (dialog in, delivery status advance, toast, bar width). No looping or decorative animation. With `prefers-reduced-motion: reduce`, drop movement and keep fades under 100 ms.

## 9. Layout sizes

| Token | Value |
| --- | --- |
| `--tap-min` | 48 px (hard minimum 44 px) |
| `--content-fan` | 1040 px max width (register form with ticket stub) |
| `--content-wide` | 1120 px max width (org and admin) |
| `--stub-w` | 15rem (ticket stub column) |
| `--sidebar` | 240 px |
| `--rail` | 72 px (icon rail on small tablets) |
| `--row-h` | 48 px (table rows) |
| `--header-h` | 60 px |
| `--bottom-nav-h` | 56 px |

## 10. Breakpoints and device classes

Mobile first. `sm` 480 px, `md` 768 px, `lg` 1024 px, `xl` 1280 px. Design starts at 360 px width.

A landscape phone is wider than 768 px, so a short-height rule tells it from a tablet: landscape phone means `orientation: landscape` and height under 500 px.

The six device classes are test sizes, in both orientations. They are not extra breakpoints.

| Class | Portrait | Landscape |
| --- | --- | --- |
| Phone small | 360 x 640 | 640 x 360 |
| Phone large | 430 x 932 | 932 x 430 |
| Tablet small | 768 x 1024 | 1024 x 768 |
| Tablet large | 1024 x 1366 | 1366 x 1024 |
| Desktop small | 1280 x 720 | n/a |
| Desktop large | 1920 x 1080 | n/a |

Navigation by class is in [ui-rules.md](ui-rules.md) section 10.

## 11. Layers (z-index)

`--z-base` 0, `--z-sticky` 10, `--z-banner` 15, `--z-dropdown` 20, `--z-overlay` 30, `--z-dialog` 40, `--z-toast` 50.

## 12. Icons

Lucide, stroke 1.75. Sizes 16, 20 (default), 24 (navigation). Decorative icons have `aria-hidden`. An icon alone is allowed only with an accessible label. Risky actions always show text next to the icon. The theme switch uses sun, moon and monitor icons with labels.

## 13. Charts

- Horizontal bars made with CSS. One color (`--brand`) per chart, with the value printed at the end of each bar.
- For comparisons, use labels or patterns, not color alone.
- Max 10 bars. Group the rest as "Other".
- Each chart has a text summary or a table equivalent for screen readers.

## 14. Themes and CSS variables

Three settings: System (default), Light, Dark. The choice is saved in `localStorage` under `pamoja:theme` and applied by a small inline script before first paint, so the page does not flash. The script sets `data-theme="light"` or `data-theme="dark"` on `<html>`. No attribute means System.

```css
:root { /* light values from section 2 */ color-scheme: light; }

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { /* dark values from section 2 */ color-scheme: dark; }
}

:root[data-theme="dark"] { /* same dark values */ color-scheme: dark; }
```

Spacing, radius, type, motion, size and layer tokens are theme-independent and are declared once in `:root`.

## 15. Prototype name map

`index.html` uses other names. `--accent` is green there and gold here, so never copy a prototype rule that uses `--accent` without mapping it.

| Prototype | Here |
| --- | --- |
| `--sunk` | `--surface-muted` |
| `--muted` | `--ink-muted` |
| `--line` | `--border` |
| `--accent`, `--accent-ink`, `--accent-soft` | `--brand`, `--on-brand`, `--brand-soft` |
| `--stub-gold` | `--accent` |
| `--gold`, `--gold-soft` | `--warning`, `--warning-soft` |
| `--shadow` | `--elev-1` to `--elev-3` |
| `--f-display`, `--f-body`, `--f-mono` | `--font-display`, `--font-body`, `--font-mono` |
