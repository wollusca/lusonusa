# LUSONUSA website: design tokens

Draft for the new site (branch `redesign/new-brand`), 3 Dec 2026. Built from the logo approved on 3 Dec 2026.
Source of truth for the logo: `~/Documents/research/hub/logo/approved/` (copied to `redesign/brand/`). Never edit the SVGs here; re-copy them after a new export.

## Subject and the page's job

LUSONUSA is a two-country advisory desk. It has two audiences:

- **LUSO:** Portuguese companies and citizens going to Indonesia.
- **NUSA:** Indonesians living in, or moving to, Portugal.

The homepage's job is to let either visitor see in seconds that the desk handles their situation, then start a WhatsApp conversation.

## The logo's vibe, and what the site takes from it

The letters are heavy, round and geometric, in cobalt. A single thin gold line (the 25 de Abril bridge cable) spans the word, and a gold semicolon follows it. The result is confident and calm, with one warm accent.

The site takes three things from it:
- **Cobalt** as the working colour.
- **Gold** only as line and mark, never as text.
- **The bridge cable** and **the semicolon** as signature devices. Both are **provisional**:
  - The brand kit still lists graphics built from the cable lines as "still to choose".
  - Under the logo rule, the semicolon appears only with the ADVISORY PARTNER wording. Using it on its own in a headline (option C) needs Aditya's OK.

Everything else stays quiet: white ground, lots of space, no gradients, no glow, no glass.

## Colour

| Token | Hex | Use | Contrast |
| --- | --- | --- | --- |
| `--cobalt` | `#0047AB` | logo letters, headings, buttons, links, focus ring on light grounds | 8.4:1 on white |
| `--navy` | `#0A2463` | dark grounds, button hover | 14.5:1 with white |
| `--gold` | `#E3B341` | cable lines, small square markers, focus ring on navy | shapes only (1.9:1 on white); 7.5:1 on navy, but the brand allows it as large text only |
| `--ink` | `#141823` | body text | 17.7:1 |
| `--muted` | `#566074` | secondary text, captions | 6.3:1 |
| `--rule` | `#D3DBF0` | hairlines | — |
| `--rule-strong` | `#B9C6EE` | hovered card borders | — |
| `--on-navy-muted` | `#B9C6EE` | secondary text on navy | 8.6:1 on navy |
| `--wash` | `#E9EEFB` | quiet grounds, hovered rows | — |
| `--paper` | `#FFFFFF` | page | — |

There is one accent (gold). The Tide orange `#FF5A1F` from the reports is **not** used on the website.

## Type

The site is **mobile-first** (Aditya, 3 Dec 2026). Phone sizes are the base; on phones, nothing a visitor must read is under 14px, and tap targets are at least 48px. `site/css/tokens.css` holds the live values.


- **Geist**, self-hosted, OFL licence in `redesign/fonts/`. Headings 700–800 with tight tracking, to echo the logo's weight. Body 400.
- **Geist Mono** for labels, route tags (`PT → ID`), hours, prices.
- The logo is always the SVG file; never type "LUSONUSA" in a font as a logo.

| Token | Size / line-height | Use |
| --- | --- | --- |
| `--t-display-xl` | clamp(44px, 6.6vw, 96px) / 1.02, 800, −0.035em | hero headline, option C |
| `--t-display` | clamp(40px, 6.2vw, 88px) / 1.02, 800, −0.035em | hero headline |
| `--t-h1-cover` | clamp(34px, 4.4vw, 60px) / 1.02, 800 | headline beside the big logo, option B |
| `--t-h2` | clamp(28px, 3.4vw, 44px) / 1.1, 700, −0.025em | section titles (not used yet) |
| `--t-h3` | 20px / 1.25, 650, −0.01em | card titles |
| `--t-body` | 17px / 1.55, 400 | paragraphs |
| `--t-ui` | 15px / 1.45 | buttons, nav, card lists |
| `--t-small` | 14px / 1.45 | captions, chips |
| `--t-label` | 12px / 1.2, Geist Mono 500, 0.08em, uppercase | eyebrows, tags |

## Space, radius, motion

- **Spacing:** `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48 · `--s8` 64 · `--s9` 96 (px).
- **Radius:** `--r-sm` 6px (tags, inputs) · `--r-md` 12px (cards, buttons). The logo's corners are rounded, so the UI is softly rounded too, but nothing is pill-shaped except the language switch.
- **Shadow:** hairline borders by default. `--lift` (`0 1px 2px rgba(10,36,99,.06), 0 8px 24px rgba(10,36,99,.08)`) goes on hovered cards and on the one interactive panel (the option C picker).
- **Motion:** 180ms `cubic-bezier(.2,.7,.2,1)` for hovers. The cable draws in once on load, left to right (`--dur-cable` 900ms, clip reveal). There's no scroll-jacking and no autoplay video. `prefers-reduced-motion` removes all of it.

## Logo use on the web (from the brand kit, confirmed 3 Dec 2026)

| Width | Version | Notes |
| --- | --- | --- |
| ≥ 243px | full | bridge, name, semicolon, ADVISORY PARTNER |
| 95–242px | bridge-name | the nav uses this, at 150px |
| < 95px | name only | |

- **Semicolon:** appears only with the wording.
- **Grounds:** colour version on light grounds, white version on navy or cobalt. Never blue letters on a dark ground.
- **Clear space:** about half the letter height on every side.
- **Favicon:** the small mark is **still open**. The draft pages use a temporary favicon, marked TEMP.

## Layout

- Content max width 1200px with a 24px gutter (16px under 480px).
- Breakpoints checked at 375, 768 and 1280px.
