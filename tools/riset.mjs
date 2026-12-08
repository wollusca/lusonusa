// Reads an article's check from the riset-hub room (read-only) and decides the publish gate.
// Rules: ~/Documents/research/articles/README.md ("The publish gate"). Only public fields leave this
// file: claim id, language, kind, verdict and the law it rests on. `notes` and `fix` never do.

import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { homedir } from 'node:os';

export const RISET_DIR = process.env.RISET_ARTICLES || join(homedir(), 'Documents/research/articles');

// Verdicts that let a claim through the gate. `confirmed` is for a service or practice claim Aditya confirmed;
// `removed` for a sentence that was cut.
export const OK_VERDICTS = new Set(['matches', 'confirmed', 'removed']);

// ── claims.yaml: a strict reader for the room's flat format. Anything else is an error, never a guess. ──
export function parseClaims(src) {
  const claims = [];
  let cur = null;
  src.split('\n').forEach((line, i) => {
    if (/^\s*(#.*)?$/.test(line)) return;
    let m;
    if ((m = line.match(/^- id: ([A-Za-z0-9-]+)\s*$/))) { cur = { id: m[1] }; claims.push(cur); return; }
    if (cur && (m = line.match(/^  ([a-z_]+): (.*)$/))) { cur[m[1]] = scalar(m[2], i + 1); return; }
    throw new Error(`claims.yaml line ${i + 1}: cannot read "${line.slice(0, 60)}"`);
  });
  return claims;
}

function scalar(raw, n) {
  // A quoted value may hold " #"; only text after the closing quote can be a comment.
  const r = raw.trim();
  if (r.startsWith('"')) {
    const m = r.match(/^("(?:[^"\\]|\\.)*")\s*(?:#.*)?$/);
    if (!m) throw new Error(`claims.yaml line ${n}: unclosed quote`);
    return JSON.parse(m[1]);
  }
  if (r.startsWith("'")) {
    const m = r.match(/^'((?:[^']|'')*)'\s*(?:#.*)?$/);
    if (!m) throw new Error(`claims.yaml line ${n}: unclosed quote`);
    return m[1].replace(/''/g, "'");
  }
  const v = r.replace(/\s+#.*$/, '').trim();
  if (/^[|>]/.test(v)) throw new Error(`claims.yaml line ${n}: block text is not supported`);
  if (v === 'true') return true;
  if (v === 'false') return false;
  return v;
}

// ── Lontar ref → a name a reader understands ──
const TYPE = { uu: 'UU', pp: 'PP', perpres: 'Perpres', perppu: 'Perppu', 'permen-inves': 'BKPM Reg.', 'permen-kum': 'Permenkum', dl: 'DL' };
const NAMED = { 'prt-dl-1995-207': 'Código do Notariado' };

export function lawOf(ref) {
  const m = ref.trim().match(/^(idn|prt)-([a-z]+(?:-[a-z]+)?)-(\d{4})-([0-9a-z-]+?)#([^@]+)(?:@.*)?$/);
  if (!m) return null;
  const [, j, type, year, no, prov] = m;
  const id = `${j}-${type}-${year}-${no}`;
  const law = NAMED[id] || `${TYPE[type] || type.toUpperCase()} ${no.toUpperCase()}/${year}`;
  return { id, law, part: partOf(prov), tag: j === 'idn' ? 'ID' : 'PT' };
}

function partOf(p) {
  let m;
  if ((m = p.match(/(?:pasal|artigo)-([0-9a-z]+)$/))) return `Art. ${m[1].toUpperCase()}`;
  if (p.startsWith('lampiran')) return 'Annex';
  if (p === 'pembukaan') return 'Preamble';
  return '';
}

export function lawsOfClaim(c) {
  const out = String(c.lontar_ref || '').split(';').map(s => s.trim()).filter(Boolean).map(lawOf).filter(Boolean);
  if (c.outside_lontar && c.source) {
    try { out.push({ id: c.source, ...sourceOf(new URL(c.source).hostname), part: '' }); } catch { /* not a link */ }
  }
  return out;
}

// Official sources outside Lontar, named for readers. Unknown sites show their host name.
const SOURCES = [
  [/(^|\.)dre\.pt$/, 'Diário da República', 'PT'],
  [/portaldasfinancas\.gov\.pt$/, 'Portal das Finanças', 'PT'],
  [/seg-social\.pt$/, 'Segurança Social', 'PT'],
  [/aima\.gov\.pt$/, 'AIMA', 'PT'],
  [/hcch\.net$/, 'HCCH (Hague Conference)', 'INT'],
  [/^(eportugal\.)?gov\.pt$/, 'ePortugal (gov.pt)', 'PT'],
];
function sourceOf(host) {
  const h = host.replace(/^www\./, '');
  const hit = SOURCES.find(([re]) => re.test(h));
  return hit ? { law: hit[1], tag: hit[2] } : { law: h, tag: h.endsWith('.pt') ? 'PT' : 'INT' };
}

// "UU 40/2007 Art. 92, 108" for one claim (first law named; its articles joined)
export function claimLabel(c) {
  const laws = lawsOfClaim(c);
  if (!laws.length) return '';
  const first = laws[0].law;
  const parts = laws.filter(l => l.law === first && l.part).map(l => l.part.replace('Art. ', ''));
  return parts.length ? `${first} ${formatParts(parts)}` : first;
}

// ["92", "7", "Annex"] → "Art. 7, 92 · Annex": articles in order, then annex or preamble
export function formatParts(parts) {
  const u = [...new Set(parts)];
  const arts = u.filter(p => !/^(Annex|Preamble)$/.test(p))
    .sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0) || a.localeCompare(b));
  const other = u.filter(p => /^(Annex|Preamble)$/.test(p));
  return [arts.length ? `Art. ${arts.join(', ')}` : '', ...other].filter(Boolean).join(' · ');
}

// One row per law, for "How this was checked". Only claims that match count.
export function lawList(claims) {
  const by = new Map();
  for (const c of claims) {
    if (c.verdict !== 'matches') continue;
    for (const l of lawsOfClaim(c)) {
      const row = by.get(l.id) || { law: l.law, tag: l.tag, parts: new Set() };
      if (l.part) row.parts.add(l.part.replace('Art. ', ''));
      by.set(l.id, row);
    }
  }
  return [...by.values()].map(r => ({ law: r.law, tag: r.tag, parts: [...r.parts] }));
}

// ── status.md: the 7 boxes and Aditya's sign-off ──
export function parseStatus(src) {
  // `[x]` is done; `[n/a]` is an item with nothing to check (riset-hub README), counted as done.
  const boxes = [...src.matchAll(/^- \[( |x|X|n\/a)\] (\d)\./gm)].map(m => ({ n: +m[2], done: m[1] !== ' ' }));
  const line7 = src.match(/^- \[(?:x|X)\] 7\..*→\s*(.*)$/m); // sign-off must be ticked, never n/a
  const who = line7 ? line7[1].replace(/_+/g, '').trim() : '';
  const date = (who.match(/\d{4}-\d{2}-\d{2}/) || [])[0] || '';
  return { boxes, signedBy: who, date };
}

export const sha256 = buf => createHash('sha256').update(buf).digest('hex');

// The text riset-hub checked: draft.md names the SHA-256 of the file it snapshotted.
export function parseDraftHash(src) {
  return (src.match(/SHA-256\s+([0-9a-f]{12,64})/i) || [])[1] || '';
}

// The gate. Every reason is a sentence for the build log.
export function gate({ claims, status, draftHash, contentHash, usedClaims = [] }) {
  const why = [];
  if (!claims) return { pass: false, why: ['no riset-hub folder for this article'] };
  const seven = [1, 2, 3, 4, 5, 6, 7].every(n => status?.boxes.find(b => b.n === n)?.done);
  if (!seven) why.push('status.md: not all 7 gate boxes are ticked');
  if (!status?.signedBy || !status.date) why.push('status.md: no sign-off with a date by Aditya');
  if (!draftHash || !contentHash.startsWith(draftHash)) why.push('the text riset-hub checked is not this content file (hash differs)');
  const bad = claims.filter(c => !OK_VERDICTS.has(c.verdict));
  if (bad.length) why.push(`${bad.length} of ${claims.length} claims are not cleared (${[...new Set(bad.map(c => c.verdict))].join(', ')})`);
  const ids = new Set(claims.map(c => c.id));
  const missing = usedClaims.filter(id => !ids.has(id));
  if (missing.length) why.push(`the page cites claims riset-hub doesn't have: ${missing.join(', ')}`);
  return { pass: why.length === 0, why };
}

// Read everything for one article. `contentPath` is the site's content file for it.
export function readCheck(risetSlug, contentPath, usedClaims, dir = RISET_DIR) {
  const contentHash = sha256(readFileSync(contentPath));
  const folder = risetSlug && join(dir, risetSlug);
  if (!folder || !existsSync(join(folder, 'claims.yaml'))) {
    return { claims: null, laws: [], date: '', gate: gate({ claims: null }) };
  }
  const claims = parseClaims(readFileSync(join(folder, 'claims.yaml'), 'utf8'))
    .map(({ id, lang, kind, verdict, lontar_ref, outside_lontar, source }) => ({ id, lang, kind, verdict, lontar_ref, outside_lontar, source }));
  const status = parseStatus(readFileSync(join(folder, 'status.md'), 'utf8'));
  const draftHash = parseDraftHash(readFileSync(join(folder, 'draft.md'), 'utf8'));
  return {
    claims,
    laws: lawList(claims),
    date: status.date,
    gate: gate({ claims, status, draftHash, contentHash, usedClaims }),
  };
}
