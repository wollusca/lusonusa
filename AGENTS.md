# AGENTS.md — instructions for AI coding agents (Antigravity, Gemini, Claude, Copilot, …)

LUSONUSA (www.lusonusa.agency) is a static website: plain HTML, CSS and JavaScript, kept in GitHub (`main`). **Pushing to `main` does not publish it by itself:** www.lusonusa.agency is served by a shared web host (cPanel, LiteSpeed) whose `public_html` is a git copy of this repo. The site goes live when the owner presses **Update from Remote** in cPanel → Git Version Control. The whole repo is on the host, so folders that are not website (`content/`, `docs/`, `tools/`, `tests/`, `redesign/`) each carry an `.htaccess` that blocks web access; keep them, and add one to any new non-public folder. Don't change DNS or mail (MX) records without the owner's approval. The homepage needs no build step; the guides are built from `content/articles/*.json` by `node tools/build-articles.mjs` (see `README.md`). Run `npm test` before pushing.

New-brand site since 8 Dec 2026 (owner-approved; replaced the October 2026 homepage).

## ⚠️ Required after editing the legal pages' CSS or JS
Browsers cache `legal.css` and `legal.js`. The legal pages load them with version tags (`legal.css?v=6e3521b2`). If you change either file and don't update the tags, visitors with a cached copy get the **new HTML with the old CSS**.

**Before every commit that touches `legal.css` or `legal.js`, run:**
```bash
./tools/bump-asset-versions.sh
```
Commit the HTML files it changes together with your CSS/JS change. The script is safe to run any number of times.

Optional, once per machine: `git config core.hooksPath .githooks` installs a pre-commit hook that runs the script for you.

## Project map
| Path | What it is |
|---|---|
| `index.html`, `css/`, `js/` | Homepage. All copy is translated in `js/strings.js` (EN/PT/ID); settings (WhatsApp, hours, holidays) in `js/config.js` |
| `guides/` | Built guide pages and `guides/guides.js` (homepage list). Generated: don't edit by hand |
| `content/articles/` | Guide source files. Any byte change un-publishes the guide until riset-hub re-checks it |
| `articles/` | Redirects from the old guide addresses |
| `assets/brand/`, `assets/fonts/` | Logos and the Geist font (self-hosted) |
| `terms.html` / `termos.html`, `privacy.html` / `privacidade.html` | Legal pages in EN and PT, styled by `legal.css`; `legal.js` = "Show NIF" button |
| `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, icons, `og-image.jpg` | SEO and site files |
| `assets/img/` | Optimised images (WebP + JPEG, several sizes) |
| `DESIGN.md`, `css/tokens.css` | Design tokens for the new brand. Follow them. (`docs/design/2026-10-redesign/` is the previous design, kept for reference) |
| `docs/research/`, `docs/operations/`, `docs/content/` | Legal/tax research, client SOP, content plans (not part of the website) |
| `tools/` | Helper scripts |

## Rules that must not be broken
1. **Translations:** every visible text has EN, PT (European Portuguese) and ID versions in `js/strings.js`, and the HTML default text must equal the EN entry. New text not yet checked by a native speaker goes in the `DRAFT` list. Add all three when you add text. Two-part titles use `"part one | part two"`; each part becomes its own line.
2. **Legal wording:** LUSONUSA gives information, guidance and in-person accompaniment, **not legal advice**, and is not a law firm. Never call anyone a "sworn translator" (*tradutor juramentado*, *penerjemah tersumpah*). Translations are "certified before a Portuguese notary". Don't promise outcomes or referrals to partners that don't exist. Only promise replies "in English or Indonesian".
3. **Personal data:** never write the operator's NIF as plain text anywhere in the repo (it is public). It is stored encoded in the legal pages and revealed by `legal.js`. Don't publish a home address.
4. **Business identity:** LUSONUSA is a network of independent professionals. Do not mention "PT Wollusca Sukses Bersama" anywhere on the site. Do not mention the Embassy of Indonesia except in Aditya's bio text.
5. **Guides go live only through the riset-hub gate:** every claim cross-checked against Lontar and signed off by Aditya. `tools/build-articles.mjs` publishes only guides that pass; never bypass it or hand-edit `guides/`. The visa guide is held back until it passes.
6. **Contacts:** WhatsApp `351930534440` (constant `WHATSAPP_NUMBER` in `js/config.js`), email `contact@lusonusa.agency`. Never use placeholder numbers.
7. **No unpinned third-party scripts**, e.g. no `@latest` from a CDN. Icons are inline SVG. No YouTube embeds or pinned (`position: fixed`) background videos; they caused scroll glitches and privacy issues.
8. **Design:** follow `DESIGN.md` and `css/tokens.css` (Geist, self-hosted; brand logos in `assets/brand/`). Aditya owns the visual design. Keep WCAG AA contrast and visible keyboard focus.

## Before pushing to `main`
- Run `npm test`, and `./tools/bump-asset-versions.sh` if `legal.css`/`legal.js` changed (see above).
- Open the page with a local server (`python3 -m http.server`), not by double-clicking: check desktop and mobile widths, switch EN/PT/ID, and confirm there are no console errors.
- Prefer working on a branch and letting the owner preview it before merging to `main`.
