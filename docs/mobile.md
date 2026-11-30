# Mobile

Status: Implemented demo 0.3. Last updated: 2026-11-30. The phone experience is the main experience for fans. Rules for all screens: [ui-rules.md](ui-rules.md).

## 1. What the mobile app is, and why this approach

The mobile app is the same Next.js app, installed as a PWA (progressive web app). A fan opens a link, taps "Add to Home Screen" or "Install", and gets an icon that opens full screen and works offline.

Why a PWA and not a native app:

| Reason | Detail |
| --- | --- |
| No store review or download | A fan can start from a link on a ticket or a poster |
| One codebase | Matches the owner's Next.js stack, and the pitch needs speed |
| Low cost | Free hosting, no store fees |
| Small | Better for weak networks and low storage |

Trade-offs:

- iOS has fewer PWA features than Android (install steps are manual, push needs the app installed and a recent iOS).
- No background work. A PWA cannot receive SMS or run a background service.
- In a real build, safety messages go by SMS or WhatsApp, not by app push. The app is for registering and managing, not the only delivery channel.

## 2. How it differs from the web version

| Area | Web (desktop) | Mobile (PWA) |
| --- | --- | --- |
| Main users | Organizers and admins | Fans (and organizers on the move) |
| Layout | Icon rail or sidebar, full tables | Single column, bottom tabs, tables become cards |
| Install | Optional | Encouraged on the success screen |
| Offline | Nice to have | Required for the register form and tickets |
| Input | Keyboard and mouse | Touch, numeric keyboards, autofill |

## 3. Connecting and pairing

Not applicable in v1. There is no device pairing. A fan is tied to a random device id kept in the browser. The one-tap role entry for fan, organizer and admin needs no pairing.

In v2, a fan signs in with a phone code, which links tickets to the person across devices (see security.md section 2).

## 4. Offline behavior

| Case | Behavior |
| --- | --- |
| First visit, online | App shell, fonts and the offline page are cached |
| Later visit, offline | App opens. Register form and My tickets work. A banner says "You are offline. Changes are saved on this phone." |
| Register while offline | Saved in this browser. A real build needs a server sync queue |
| Organizer screens offline | Cached screens show local fake data; broadcast actions remain demo-only and do not send anything externally |
| Not cached page while offline | Shows the offline page with a link back to My tickets |
| Cache update | New version is fetched in the background. A "Reload for the latest version" notice appears. No silent reloads during a form |

In v1 the data is already local, so "offline" mostly means the app still loads. The queue and sync logic is v2 work. The docs and the UI must not claim real syncing in v1.

## 5. Native features used

| Feature | Use | Notes |
| --- | --- | --- |
| Install to home screen | Icon and full-screen mode | Manifest and service worker |
| Numeric keyboard | Phone and code fields | `inputMode="tel"` and `inputMode="numeric"` |
| Autofill | One-time code field | `autocomplete="one-time-code"` (useful in v2) |
| Share | Share the registration link | Web Share API where available, copy link as fallback |
| Safe area insets | Notches and home bars | `env(safe-area-inset-*)` |

Not used in v1: camera or QR scanning, geolocation, push notifications, contacts, biometrics. Location is never collected.

## 6. Notifications

None in v1. Incoming broadcasts show in the in-app message list. In a real build, delivery is by SMS or WhatsApp. Web push could be a later extra for installed users.

## 7. Mobile screens and gestures

| Screen | Notes |
| --- | --- |
| Landing | Role chooser. Big tap targets |
| Register | One column. Sticky submit button above the keyboard |
| Phone code | Numeric keypad |
| My tickets | Vertical list of ticket cards |
| Messages | Broadcasts from organizers, newest first. A new one also shows a toast |
| Ticket detail | "I'm safe" and "I need help" large at the bottom |
| Settings | Language toggle, delete my data |

Navigation: a 56 px bottom tab bar on every phone screen, in portrait and landscape. Fans: Register, Tickets, Messages, Settings. Organizers and admins: at most 5 tabs, extra pages under More. Details: ui-rules.md section 10.

Gestures: tap, scroll, back. No swipe-only actions, no long press, no pinch needed. Every action works with a plain tap. The browser's back button must always return to the previous screen.

## 8. Design rules

- Minimum width 360 px. Test the six device classes in both orientations (ui-tokens.md section 10).
- Tap targets at least 48 px with 8 px spacing.
- Body text 16 px or larger. Inputs 16 px to stop iOS zoom.
- Primary action within thumb reach (bottom of the screen on forms).
- High contrast for sunlight. Use the tokens in ui-tokens.md, light theme by default.
- No hover-only information.
- Use `100dvh`, not `100vh`, for full-height layouts.
- Respect safe areas and the on-screen keyboard.

## 9. Mobile-specific security

| Topic | v1 | Real build |
| --- | --- | --- |
| App lock | Not needed (fake data) | Optional device-level lock reminder. App does not store sessions longer than needed |
| Secure storage | `localStorage`, not secure | Server session cookie. Minimal data on device |
| Device removal and lost phone | "Delete my data" removes local data | Fan can delete from any device after phone sign-in. Server sessions can be revoked |
| Shared phones | Warn on the delete screen that data is on this phone | Sign out clears local data |
| Screenshots of ticket card | Phone is masked | Same |
| Install source | Only from the official URL | Same. Show the URL clearly on the landing page to reduce look-alike sites |

## 10. Budgets

| Item | Budget |
| --- | --- |
| Register page JS on first load | Under 200 KB gzip |
| LCP on Slow 4G, mid-range Android profile | Under 2.5 s |
| App shell cache size | Under 2 MB |
| Time to interactive offline (second visit) | Under 2 s |
| Battery and CPU | No timers running when the app is in the background |

## 11. Code structure

Same repo and same code as the web app. Mobile behavior comes from responsive CSS, the manifest, the service worker (`public/sw.js`) and responsive navigation and banners in `AppShell`. No separate mobile folder.

## 12. Development and testing

- Chrome DevTools device mode for layout. Network throttling set to Slow 4G. CPU throttling 4x.
- Lighthouse run in an incognito window on a production build.
- Test install and offline on a real Android phone. Test Add to Home Screen on a real iPhone if one is available.
- Test with the on-screen keyboard open, with large system text, and in dark mode.

## 13. Release

Release is the web deploy to Vercel (see development.md). Installed PWAs update on the next open after the new service worker takes over. There is no store listing. Share the public URL and short install steps:

- Android (Chrome): menu, then "Install app" or "Add to Home screen".
- iPhone (Safari): Share, then "Add to Home Screen".

## 14. Mobile tasks

| ID | Task | Done when | Belongs to |
| --- | --- | --- | --- |
| M-01 | Test on a real low-end or mid-range Android phone with throttled network | Register flow under 60 seconds, no layout breaks at 360 px | P5-02 |
| M-02 | Write install steps for Android and iPhone and show them on the success screen | Steps visible and accurate on both | P5-02 |
| M-03 | Offline test of register form and My tickets | Works with network off after one visit | P5-02 |
| M-04 | Tap target and keyboard overlap audit | No target under 44 px, submit never hidden by keyboard | P5-03 |
| M-05 | Safe area and `dvh` check on a notched phone | No content under the notch or home bar | P5-02 |

## 15. Open questions

1. Is WhatsApp the better delivery channel than SMS for fans in these three countries?
2. How should fans without a smartphone register (organizer-assisted desk, paper form)?
3. Should installed fans get web push as an extra channel in v2?
4. Who writes and checks the install steps in Swahili?
