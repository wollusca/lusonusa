// Article page renderer: content + check → one HTML string. Pure: no file access.
// The short-answer card takes one of five shapes, chosen by the question the article answers:
//   steps   "How do I…?"            numbered steps + a list people tick and send
//   pick    "Which one is for me?"  people tap their case and see only its answer
//   numbers "What does it take?"    key figures, each with the law under it
//   compare "What's the difference?" the order, then one row per question across all
//   verdict "Can I…? / Do I…?"      Yes / No, then the conditions

import { t } from '../js/strings.js';
import { claimLabel, formatParts } from './riset.mjs';

export const TYPES = ['steps', 'pick', 'numbers', 'compare', 'verdict'];

const AUTHORS = { aditya: 'c1', mia: 'c2', joko: 'c3', nabela: 'c4' };
const AUTHOR_NAMES = { aditya: 'Aditya Putra', mia: 'Mia Gomes', joko: 'Joko Supriyanto', nabela: 'Nabela Huwaida' };

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const waLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

// Every claim id the page cites, so the gate can check riset-hub has them.
export function usedClaims(a) {
  const ids = [];
  const walk = v => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) k === 'claim' && x ? ids.push(x) : walk(x);
  };
  walk(a.answer);
  return [...new Set(ids)];
}

// Content errors are caught before anything is written.
export function validate(a) {
  const err = [];
  for (const k of ['slug', 'lang', 'type', 'category', 'title', 'description', 'author', 'answer', 'cta']) if (!a[k]) err.push(`missing "${k}"`);
  if (a.type && !TYPES.includes(a.type)) err.push(`unknown type "${a.type}"`);
  if (a.author && !AUTHORS[a.author]) err.push(`unknown author "${a.author}"`);
  if (a.slug && !/^[a-z0-9-]+$/.test(a.slug)) err.push('slug must be lowercase letters, digits and dashes');
  const need = { steps: ['steps'], pick: ['question', 'cases'], numbers: ['items'], compare: ['columns', 'rows'], verdict: ['word', 'line'] }[a.type] || [];
  for (const k of need) if (!a.answer?.[k]) err.push(`answer needs "${k}" for type ${a.type}`);
  const { riset, ...shown } = a; // the riset-hub folder name is internal and keeps its old name
  if (/sworn/i.test(JSON.stringify(shown))) err.push('uses "sworn" (site rule: translations are certified, not sworn)');
  return err;
}

const fmtDate = (iso, lang) => iso
  ? new Intl.DateTimeFormat({ en: 'en-GB', pt: 'pt-PT', id: 'id-ID' }[lang] || 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'))
  : '';

const SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z M9 12l2 2 4-4"/></svg>';
const CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

/**
 * @param a    article content (content/articles/<slug>.json)
 * @param ctx  { mode: 'publish'|'preview', check: from riset.readCheck, root: path to site/, whatsapp }
 */
export function renderArticle(a, ctx) {
  const L = a.lang;
  const T = (k, v) => t(L, k, v);
  const { check, root, mode } = ctx;
  const live = mode === 'publish';
  const claims = new Map((check.claims || []).map(c => [c.id, c]));

  // A claim's tag: ✓ and its law only when riset-hub says it matches. Otherwise "being checked".
  const tag = id => {
    if (!id) return '';
    const c = claims.get(id);
    if (c?.verdict === 'matches') return `<em class="law">✓ ${esc(claimLabel(c))}</em>`;
    if (live) throw new Error(`${a.slug}: claim ${id} is not "matches" but the page is being published`);
    return `<em class="law wait">${esc(T('article.pending'))}</em>`;
  };

  const nLaws = check.laws.length;
  const stamp = live
    ? `<p class="a-stamp">${SHIELD}${esc(T(nLaws === 1 ? 'article.checked.one' : 'article.checked', { n: nLaws, date: fmtDate(check.date, L) }))}</p>`
    : `<p class="a-stamp is-preview">${CLOCK}${esc(T('article.preview'))}</p>`;

  const card = CARDS[a.type](a.answer, { T, tag, esc });
  const wa = waLink(ctx.whatsapp, a.cta.message);

  const details = (a.details || []).map(d => `
      <details><summary>${esc(d.q)}</summary>${d.p.map(p => `<p>${esc(p)}</p>`).join('')}</details>`).join('');

  const proofRows = check.laws.map(l => `
        <li><span>${esc(l.law)}${l.parts.length ? `, ${esc(formatParts(l.parts))}` : ''}</span><span class="a-tag">${l.tag}</span></li>`).join('');
  const proof = (live || nLaws) ? `
    <aside class="a-proof" aria-labelledby="proof-h">
      <h2 id="proof-h">${live ? '✓ ' : ''}${esc(T(live ? 'article.proof' : 'article.sources'))}</h2>
      <p>${esc(T('article.proof.note'))}</p>
      <ul>${proofRows}
      </ul>
    </aside>` : '';

  const ak = AUTHORS[a.author];
  return `<!doctype html>
<html lang="${L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(a.title)} · LUSONUSA</title>
<meta name="description" content="${esc(a.description)}">
${live ? '' : '<meta name="robots" content="noindex, nofollow">\n'}<meta name="theme-color" content="#0047AB">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(a.title)}">
<meta property="og:description" content="${esc(a.description)}">
<link rel="icon" href="${root}assets/brand/lusonusa-logo-name-colour.svg">
<link rel="preload" href="${root}assets/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}css/tokens.css">
<link rel="stylesheet" href="${root}css/article.css">
<script type="module" src="${root}js/article-page.js"></script>
</head>
<body data-type="${a.type}">
<!-- Built by site/tools/build-articles.mjs from content/articles/${a.slug}.json (${mode}). Edit the content file, not this page. -->
<header class="a-bar">
  <a href="${root}index.html"><img src="${root}assets/brand/lusonusa-logo-bridge-name-colour.svg" alt="LUSONUSA" width="132" height="30"></a>
  <a class="a-back" href="${root}index.html#guides">${esc(T('guides.all'))}</a>
</header>
<main>
  <article>
    <div class="a-top">
      <div class="a-col">
        <p class="a-cat">${esc(a.category)}</p>
        <h1>${esc(a.title)}</h1>
        ${stamp}
      </div>
    </div>
    <div class="a-col">
      <section class="a-card" aria-labelledby="ans-h">
        ${card}
      </section>
      ${a.type === 'steps' && a.answer.checklist ? checklist(a.answer.checklist, T) : ''}
      <section class="a-block" aria-labelledby="det-h">
        <h2 id="det-h">${esc(T('article.details'))}</h2>${details}
      </section>
      <div class="a-author">
        <img src="${root}assets/${a.author}.jpg" alt="" width="44" height="44">
        <p><b>${esc(AUTHOR_NAMES[a.author])}</b><span>${esc(T(`team.${ak}.title`))}</span></p>
      </div>${proof}
      <p class="a-disclaimer">${esc(T('article.disclaimer'))}</p>
    </div>
  </article>
</main>
<div class="a-cta"><div class="a-col"><a href="${esc(wa)}" data-wa="${esc(ctx.whatsapp)}" data-msg="${esc(a.cta.message)}" target="_blank" rel="noopener">${esc(a.cta.label)}</a></div></div>
</body>
</html>
`;
}

function checklist(c, T) {
  const items = c.items.map((it, i) => `
          <li><label><input type="checkbox" name="have" value="${esc(it.label)}"><span>${esc(it.label)}${it.note ? `<small>${esc(it.note)}</small>` : ''}</span></label></li>`).join('');
  return `
      <section class="a-block" aria-labelledby="have-h">
        <h2 id="have-h">${esc(c.title)}</h2>
        <p class="a-intro">${esc(c.intro)}</p>
        <ul class="a-check" data-check data-total="${c.items.length}">${items}
        </ul>
        <p class="a-count" data-count data-label="${esc(T('article.ticked'))}" aria-live="polite" hidden></p>
      </section>`;
}

const CARDS = {
  steps: (x, { T, tag, esc }) => `<h2 id="ans-h" class="a-card-h">${esc(T('article.answer'))}</h2>
        <ol class="c-steps">${x.steps.map((s, i) => `
          <li><b>${i + 1}</b><span>${esc(s.title)}${s.note ? `<small>${esc(s.note)}</small>` : ''}${tag(s.claim)}</span></li>`).join('')}
        </ol>`,

  // Every case is in the HTML; without JS all show, with JS only the chosen one.
  pick: (x, { T, tag, esc }) => `<h2 id="ans-h" class="a-card-h">${esc(x.question)}</h2>
        <div class="c-chips" role="group" aria-label="${esc(x.question)}">${x.cases.map((c, i) => `
          <a href="#case-${i}" data-case="${i}" aria-pressed="${i === (x.default ?? 0)}">${esc(c.label)}</a>`).join('')}
        </div>
        <div class="c-cases" data-cases data-default="${x.default ?? 0}">${x.cases.map((c, i) => `
          <div class="c-case" id="case-${i}" data-case-panel="${i}" data-cta="${esc(c.cta?.label || '')}" data-cta-msg="${esc(c.cta?.message || '')}">
            <p class="c-you">${esc(T('article.youneed'))} <span class="c-for">· ${esc(c.label)}</span></p>
            <h3>${esc(c.result)}</h3>
            <ul>${c.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
            ${tag(c.claim)}
          </div>`).join('')}
        </div>`,

  numbers: (x, { T, tag, esc }) => `<h2 id="ans-h" class="a-card-h">${esc(T('article.numbers'))}</h2>
        <ul class="c-nums">${x.items.map(n => `
          <li${n.wide ? ' class="wide"' : ''}><strong>${esc(n.value)}${n.unit ? `<sub>${esc(n.unit)}</sub>` : ''}</strong><span>${esc(n.label)}</span>${tag(n.claim)}</li>`).join('')}
        </ul>${x.tiers ? `
        <p class="c-tiers-h">${esc(x.tiers.title)}</p>
        <ol class="c-tiers">${x.tiers.items.map(r => `<li><b>${esc(r.level)}</b>${esc(r.needs)}</li>`).join('')}</ol>
        ${tag(x.tiers.claim)}` : ''}`,

  compare: (x, { T, tag, esc }) => `<h2 id="ans-h" class="a-card-h">${esc(T('article.order'))}</h2>
        ${x.order ? `<ol class="c-order">${x.order.map(o => `<li><b>${esc(o)}</b></li>`).join('')}</ol>` : ''}
        <table class="c-cmp">
          <thead><tr>${x.columns.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>${x.rows.map(r => `
          <tbody>
            <tr class="rl"><th scope="rowgroup" colspan="${x.columns.length}">${esc(r.label)} ${tag(r.claim)}</th></tr>
            <tr>${r.cells.map(c => `<td>${esc(c)}</td>`).join('')}</tr>
          </tbody>`).join('')}
        </table>`,

  verdict: (x, { T, tag, esc }) => `<h2 id="ans-h" class="a-card-h">${esc(T('article.answer'))}</h2>
        <div class="c-verdict"><strong>${esc(x.word)}</strong><p>${esc(x.line)}</p></div>
        ${tag(x.claim)}
        ${x.conditions?.length ? `<p class="c-cond-h">${esc(T('article.aslong'))}</p><ul class="c-cond">${x.conditions.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
        ${x.but?.length ? `<p class="c-cond-h">${esc(T('article.but'))}</p><ul class="c-cond is-but">${x.but.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}`,
};
