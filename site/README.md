# LUSONUSA new site (work in progress)

This is the new-brand homepage, built as plain static files with no build step. The current live site (`/index.html`) is untouched.

Visual design is deliberately plain for now. Aditya does the design pass himself, restyling `css/site.css` without touching the behaviour code.

## Fallback

The first swipe hero (before hero v2: eyebrow, paragraph lede, same-looking cards) is saved as git tag `hero-v1-swipe`. View it with `git show hero-v1-swipe:site/index.html`.

## Run and test

- **Preview:** `python3 -m http.server 4173` from the repo root (or the `site` entry in `.claude/launch.json`), then open `http://localhost:4173/site/`.
- **Language:** add `?lang=pt` or `?lang=id` to force one.
- **Tests:** `cd site && npm test` runs Node's built-in test runner. There are no dependencies.
- **Office status at any moment:** in the browser console, `LUSONUSA.preview(new Date('2026-07-17T15:00:00Z'))`.
- **Scrub through the day:** add `?time` to the address (`/site/?time`, or `/site/?time=13:00&date=6-22`). A time bar appears at the top: drag it, press Play, or jump to 08:00 / 10:00 / 13:00 / 16:00 / 21:00. It loads `js/timebar.js` only when `?time` is there, so normal visitors never get it.

## Where things are

| File | What it holds |
| --- | --- |
| `index.html` | Page structure, with English text and a working WhatsApp link even without JS |
| `css/tokens.css` | Design tokens (from `/DESIGN.md`) |
| `css/site.css` | Layout and states; the design pass happens here |
| `js/config.js` | WhatsApp number, languages, side → language, office hours and holidays |
| `js/strings.js` | All text in EN / PT / ID; `DRAFT` lists the new strings that need a native check |
| `js/hours.js` | Open/closed status, pure and time-zone safe |
| `js/cable.js` | The cable's lean toward the active side |
| `js/main.js` | Wires it together: language, sides, CTA, clocks, menu |
| `assets/` | Approved logo SVGs (do not edit; re-copy from `research/hub/logo/approved/`) and Geist fonts (OFL) |

## State hooks for styling

JS only sets these; CSS decides how they look:

- **`.hero[data-side="luso" | "nusa" | ""]`:** the active side.
- **`[data-side-tab][aria-pressed]`:** the phone side tab that is selected.
- **`.bridge[data-swiped]`:** set once the visitor has swiped or tapped; it hides the swipe hint.
- **`.track[data-nudge]`:** set once, 1.2s after load on phones (not with reduced motion), to nudge the cards and show they slide.
- **`h1#hero-title[lang]`:** the headline's current language.
- **`.status[data-open="true" | "false"]`:** office open or closed.
- **`.nav-panel[data-open]`:** the phone menu.

## Behaviour rules

The page is **mobile-first**: the base CSS is the phone layout, and `min-width` queries add larger screens.

- **Language:** taken from `?lang=`, then the saved choice (`localStorage.lusonusa_lang`, shared with the guides), then the browser language, then English.
- **Headline:**
  - With no side active, it is in the page language.
  - With a side active, it is in that audience's language: LUSO → PT, NUSA → ID.
  - Everything else stays in the page language.
- **Phones (under 860px), swipe:**
  - The two sides are cards that snap into place. The next card peeks in from the edge, and a "Swipe for the other side" hint shows until the first swipe.
  - The page opens neutral. Once the visitor swipes or taps a PT → ID / ID → PT tab, the side follows whichever card is in view.
  - The WhatsApp bar (open/closed status plus button) is pinned to the bottom of the screen.
- **Tablet and up (860px and wider):**
  - Both cards sit side by side, and the side tabs are hidden.
  - Mouse hover or keyboard focus inside a card sets the side. Leaving the bridge or pressing Escape clears it.
  - The action bar sits inline under the cards.
- **WhatsApp:** the main button uses a greeting for the active side. Each service row opens WhatsApp with that service already written, in the page language.
- **Sizes:** text is at least 14px (17px body) and tap targets are at least 48px on phones, with nothing important behind hover.
- **Office hours:** fixed in Lisbon time, with a lunch break 12:30–13:30 (`HOURS.breaks` in `js/config.js`): the status says "back soon" with a gold dot, and the sun goes hollow. Jakarta times are calculated, so they follow Portugal's clock changes: 17:00–23:00 WIB in winter, 16:00–22:00 WIB in summer.

## Before launch

- [ ] Confirm the WhatsApp number (the old code still says "Replace with actual number").
- [ ] Confirm that the Lisbon hours are the fixed ones, and which holidays you close on (Lisbon 13 June? Indonesian holidays?).
- [ ] Native check of every key in `DRAFT` (PT-PT and Indonesian).
- [ ] Team section, guides section, footer.
- [ ] SEO: separate URLs per language (`/pt/`, `/id/`) with `hreflang`, because a JS-only switch is invisible to search engines.
- [ ] Move `site/` to the repo root, and change `../articles/` links to `articles/`.
- [ ] Pick the favicon / small mark (still open in the brand kit).
- [ ] Cache-busting file names or query strings for CSS/JS when deploying, so returning visitors get updates.
