// Page behaviour. JS only sets state (text, attributes); site.css decides how state looks.
import { LANGS, LANG_STORAGE_KEY, SIDE_LANG, HOURS, WHATSAPP_NUMBER, PLACES } from './config.js';
import { STRINGS, t } from './strings.js';
import { officeStatus, clock } from './hours.js';
import { leanCable } from './cable.js';
import { bridgeSun, STARS } from './sky.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 860px)');                    // both cards visible, no swiping
const canHover = matchMedia('(hover: hover) and (pointer: fine)');

const state = { lang: 'en', side: null, time: null }; // time: a pinned Date for testing (?time), else live

/* ── Language ───────────────────────────────────────────────
   Order: ?lang= in the URL, then the saved choice (shared with the guides), then the browser, then English. */
function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem(LANG_STORAGE_KEY); if (LANGS.includes(s)) return s; } catch {}
  for (const l of navigator.languages || []) {
    const base = l.toLowerCase().split('-')[0];
    if (base === 'pt') return 'pt';
    if (base === 'id' || base === 'in' || base === 'ms') return 'id';
  }
  return 'en';
}

function applyLang(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch {}
  $$('[data-i18n]').forEach(el => { el.textContent = t(lang, el.dataset.i18n); });
  $$('[data-i18n-attr]').forEach(el => el.dataset.i18nAttr.split(';').forEach(pair => {
    const [attr, key] = pair.split(':'); el.setAttribute(attr, t(lang, key));
  }));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  renderHeadline(false);
  renderCta();
  renderServiceLinks();
  renderGuides();
  renderStatus();
}

/* ── Hero sides (idea 1, swipe version) ─────────────────────
   Rule: with no side active the headline is in the page language. With a side active it is in that
   side's audience language (LUSO → PT, NUSA → ID). Everything else stays in the page language.

   Phones: the side follows the card in view, but only after the visitor swipes or taps a tab
   (so the page opens neutral in their own language). Tabs scroll the track to their card.
   Tablet and up: both cards are visible; hover (mouse) or keyboard focus inside a card sets the side,
   leaving the bridge or pressing Escape clears it. */
const hero = $('.hero');
const h1 = $('#hero-title');
const bridge = $('.bridge');
const track = $('[data-track]');

function renderHeadline(animate = true) {
  const lang = state.side ? SIDE_LANG[state.side] : state.lang;
  const text = t(lang, 'hero.title');
  if (h1.textContent === text && h1.lang === lang) return;
  const swap = () => { h1.textContent = text; h1.lang = lang; h1.classList.remove('is-swapping'); };
  if (!animate || reduceMotion.matches) return swap();
  h1.classList.add('is-swapping');
  setTimeout(swap, 150);
}

function setSide(side) {
  if (side === state.side) return;
  state.side = side;
  hero.dataset.side = side || '';
  $$('[data-side-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sideTab === side)));
  leanCable($('.cable-line'), side, reduceMotion.matches, placeSun); // the sun rides the line on every frame
  renderHeadline();
  renderCta();
}

function scrollToCard(side) {
  const card = $(`[data-side-card="${side}"]`);
  const pad = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
  track.scrollTo({ left: card.offsetLeft - track.offsetLeft - pad, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
}

function initSides() {
  // Phones: follow the card in view once the visitor has interacted with the track.
  let engaged = false;
  let quietUntil = 0; // after a tab tap, ignore the cards sliding past until the scroll settles
  const engage = () => { engaged = true; bridge.dataset.swiped = 'true'; };
  track.addEventListener('scroll', () => { if (!wide.matches && track.scrollLeft > 8) engage(); }, { passive: true });
  const io = new IntersectionObserver(entries => {
    if (wide.matches || !engaged || Date.now() < quietUntil) return;
    const best = entries.filter(e => e.isIntersecting && e.intersectionRatio >= 0.6).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (best) setSide(best.target.dataset.sideCard);
  }, { root: track, threshold: [0.6, 0.9] });
  $$('[data-side-card]').forEach(c => io.observe(c));
  // A second pass for scroll end, since the observer does not re-fire for a card already past the threshold.
  track.addEventListener('scrollend', () => {
    quietUntil = 0;
    if (wide.matches || !engaged) return;
    const mid = track.scrollLeft + track.clientWidth / 2;
    const card = $$('[data-side-card]').find(c => c.offsetLeft - track.offsetLeft <= mid && mid < c.offsetLeft - track.offsetLeft + c.offsetWidth);
    if (card) setSide(card.dataset.sideCard);
  });

  $$('[data-side-tab]').forEach(btn => btn.addEventListener('click', () => {
    engage(); quietUntil = Date.now() + 800; setSide(btn.dataset.sideTab); scrollToCard(btn.dataset.sideTab);
  }));

  // Tablet and up: hover and keyboard focus.
  $$('[data-side-card]').forEach(card => {
    card.addEventListener('pointerenter', e => { if (wide.matches && e.pointerType === 'mouse' && canHover.matches) setSide(card.dataset.sideCard); });
    card.addEventListener('focusin', () => { if (wide.matches) setSide(card.dataset.sideCard); });
  });
  bridge.addEventListener('pointerleave', e => { if (wide.matches && e.pointerType === 'mouse') setSide(null); });
  bridge.addEventListener('focusout', e => { if (wide.matches && !bridge.contains(e.relatedTarget)) setSide(null); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && wide.matches) setSide(null); });

  // Phones: one nudge after load shows the cards move, unless the visitor already touched them.
  const stopNudge = () => { delete track.dataset.nudge; };
  track.addEventListener('animationend', stopNudge);
  track.addEventListener('pointerdown', stopNudge, { passive: true });
  setTimeout(() => { if (!wide.matches && !engaged && !reduceMotion.matches) track.dataset.nudge = ''; }, 1200);

  // Switching between phone and wide layouts resets to neutral.
  wide.addEventListener('change', () => { engaged = false; delete bridge.dataset.swiped; setSide(null); });
}

/* ── WhatsApp links ──────────────────────────────────────────
   The main button uses the side's greeting; each service row writes that service in for the visitor. */
const waHref = text => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

function renderCta() {
  const a = $('[data-wa]');
  a.href = waHref(t(state.lang, state.side ? `wa.${state.side}` : 'wa.general'));
  $('[data-wa-label]', a).textContent = t(state.lang, state.side ? `hero.cta.${state.side}` : 'hero.cta');
  const f = $('[data-wa-footer]');
  if (f) { f.href = waHref(t(state.lang, 'wa.general')); f.textContent = t(state.lang, 'hero.cta'); }
}
/* ── Guides, from guides/guides.js (window.LUSONUSA_GUIDES): only guides that passed the publish gate ── */
function renderGuides() {
  const list = $('[data-guides]');
  if (!list) return;
  const items = window.LUSONUSA_GUIDES || [];
  list.closest('section').hidden = items.length === 0; // no data file: hide the section rather than show it empty
  list.replaceChildren(...items.map(a => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'guide';
    link.href = `guides/${a.slug}/`;
    const parts = ['guide-cat', 'guide-title', 'guide-meta'].map(c => { const sp = document.createElement('span'); sp.className = c; link.append(sp); return sp; });
    const mins = parseInt(a.readTime, 10);
    parts[0].textContent = a.categoryName;
    parts[1].textContent = (a.title && (a.title[state.lang] || a.title.en)) || '';
    parts[2].textContent = Number.isFinite(mins) ? t(state.lang, 'guides.min', { n: mins }) : a.readTime;
    li.append(link);
    return li;
  }));
}

function renderServiceLinks() {
  $$('[data-svc]').forEach(a => {
    const side = a.dataset.svc.split('.')[0];
    a.href = waHref(t(state.lang, `wa.${side}`) + t(state.lang, `svc.${a.dataset.svc}`));
    a.target = '_blank'; a.rel = 'noopener';
  });
}

/* ── Tower clocks and office status (idea 2) ── */
function renderStatus(now = state.time || new Date()) {
  renderSky(now);
  $$('.clock-time').forEach(el => { el.textContent = clock(now, el.dataset.zone); el.dateTime = now.toISOString(); });
  const s = officeStatus(now, HOURS);
  const el = $('.status');
  el.dataset.open = String(s.open);
  el.dataset.break = String(s.onBreak);
  const text = $('.status-text', el);
  delete text.dataset.i18n; // from here on JS owns this text
  if (s.onBreak) {
    text.textContent = t(state.lang, 'status.break', { lis: clock(s.nextOpen, HOURS.zone), jkt: clock(s.nextOpen, HOURS.otherZone) });
  } else if (s.open) {
    text.textContent = t(state.lang, 'status.open', { lis: clock(s.closesAt, HOURS.zone), jkt: clock(s.closesAt, HOURS.otherZone) });
  } else if (s.nextOpen) {
    const day = s.nextOpenIsToday ? t(state.lang, 'status.today')
      : new Intl.DateTimeFormat(state.lang === 'pt' ? 'pt-PT' : state.lang, { weekday: 'long', timeZone: HOURS.zone }).format(s.nextOpen);
    text.textContent = t(state.lang, 'status.closed', { day, lis: clock(s.nextOpen, HOURS.zone), jkt: clock(s.nextOpen, HOURS.otherZone) });
  } else {
    text.textContent = t(state.lang, 'status.unknown');
  }
}
function initClocks() {
  const tick = () => renderStatus();
  setTimeout(() => { tick(); setInterval(tick, 60e3); }, 60e3 - (Date.now() % 60e3) + 50);
}

/* ── Sun on the cable, and night mode (js/sky.js) ── */
const sky = $('.sky'), sunEl = $('.sun'), cableSvg = $('.cable');
let sunX = null;
function placeSun() {
  if (sunX === null) return;
  const path = $('.cable-line'), len = path.getTotalLength();
  let a = 0, b = len;                                  // find the point on the cable at x = sunX (x grows along the path)
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; path.getPointAtLength(m).x < sunX ? a = m : b = m; }
  const p = path.getPointAtLength(a), c = cableSvg.getBoundingClientRect(), s = sky.getBoundingClientRect();
  sunEl.style.left = `${c.left - s.left + p.x / 1000 * c.width}px`;
  sunEl.style.top = `${c.top - s.top + p.y / 100 * c.height}px`;
}
function renderSky(now) {
  const s = bridgeSun(now, HOURS, PLACES.lisbon);
  sky.dataset.sky = s.night ? 'night' : 'day';
  sunEl.hidden = s.night;
  sunX = s.night ? null : s.x;
  if (!s.night) { sunEl.dataset.closed = String(s.closed); placeSun(); }
}
function initSky() {
  $('.stars').append(...STARS.map(([x, y, delay]) => {
    const st = document.createElement('span'); st.textContent = '+';
    st.style.cssText = `left:${x}%;top:${y}%;animation-delay:${delay}s`;
    return st;
  }));
  new ResizeObserver(placeSun).observe(sky);
  requestAnimationFrame(() => requestAnimationFrame(() => { sky.dataset.ready = ''; })); // fades only after the first paint
}

/* ── Phone action bar: reserve exactly its height at the bottom of the page ── */
function initActionBar() {
  const bar = $('.action-bar');
  const fit = () => document.documentElement.style.setProperty('--bar-h', wide.matches ? '0px' : `${bar.offsetHeight}px`);
  new ResizeObserver(fit).observe(bar);
  wide.addEventListener('change', fit);
}

/* ── Header menu (phones) ── */
function initMenu() {
  const btn = $('.nav-menu'), panel = $('#nav-panel');
  const set = open => { btn.setAttribute('aria-expanded', String(open)); panel.dataset.open = String(open); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', panel).forEach(a => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}

/* ── Boot ── */
$$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });
$$('[data-sizer]').forEach(el => { el.textContent = STRINGS[el.dataset.sizer]['hero.title']; el.lang = el.dataset.sizer; });
$$('[data-lang]').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));
initSky();
initSides();
initMenu();
initClocks();
initActionBar();
applyLang(initialLang());

// For quick checks in the console: LUSONUSA.preview(new Date('2026-07-17T15:00:00Z'))
window.LUSONUSA = {
  preview: d => renderStatus(d),
  setTime: d => { state.time = d || null; renderStatus(); }, // pins the time (null = live); the minute tick keeps it
  state,
};

// Testing only: ?time adds a time bar to scrub through the day. Never loaded otherwise.
if (new URLSearchParams(location.search).has('time')) import('./timebar.js').then(m => m.initTimebar(window.LUSONUSA));
