import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parseClaims, parseStatus, parseDraftHash, lawOf, claimLabel, lawList, gate, formatParts } from '../tools/riset.mjs';
import { renderArticle, validate, usedClaims, TYPES } from '../tools/render-article.mjs';

const dir = new URL('../content/articles/', import.meta.url);
const articles = readdirSync(dir).filter(f => f.endsWith('.json')).map(f => [f, JSON.parse(readFileSync(new URL(f, dir), 'utf8'))]);

const CLAIMS = `# comment
- id: P08
  lang: en
  text: Minimum 2 shareholders: corporate, individual, or both.
  verdict: matches
  lontar_ref: "idn-uu-2007-40#pasal-7@2022-12-30"
  notes: "internal: R05 and a hub path"

- id: P09
  verdict: partly   # a trailing comment
  lontar_ref: "idn-uu-2007-40#pasal-92@2007-08-16; idn-uu-2007-40#pasal-108@2007-08-16"
`;
const UNSIGNED = '- [ ] 1. a\n- [ ] 2. b\n- [ ] 3. c\n- [ ] 4. d\n- [ ] 5. e\n- [ ] 6. f\n- [ ] 7. Aditya: verified (name, date) → ____________\n';
const SIGNED = UNSIGNED.replace(/\[ \]/g, '[x]').replace('____________', 'Aditya Putra, 2026-12-10');

test('claims.yaml reader: values with colons, quotes and comments', () => {
  const c = parseClaims(CLAIMS);
  assert.equal(c.length, 2);
  assert.equal(c[0].text, 'Minimum 2 shareholders: corporate, individual, or both.');
  assert.equal(c[1].verdict, 'partly');
  const q = parseClaims('- id: X1\n  notes: "asked Lontar (#800)"  # a comment\n  fix: \'it\'\'s # not a comment\'\n');
  assert.equal(q[0].notes, 'asked Lontar (#800)');
  assert.equal(q[0].fix, "it's # not a comment");
});

test('claims.yaml reader refuses what it cannot read', () => {
  assert.throws(() => parseClaims('- id: X1\n  text: >\n    long'), /block text/);
  assert.throws(() => parseClaims('- id: X1\n  text: "open'), /unclosed/);
  assert.throws(() => parseClaims('- id: X1\n    nested: 1'), /cannot read/);
});

test('Lontar refs become law names', () => {
  assert.deepEqual(lawOf('idn-uu-2007-40#pasal-7@2022-12-30'), { id: 'idn-uu-2007-40', law: 'UU 40/2007', part: 'Art. 7', tag: 'ID' });
  assert.equal(lawOf('idn-permen-inves-2025-5#pasal-26@unknown').law, 'BKPM Reg. 5/2025');
  assert.equal(lawOf('prt-dl-2006-76-a#artigo-38@unknown').law, 'DL 76-A/2006');
  assert.equal(lawOf('prt-dl-1995-207#codigo-artigo-44@unknown').law, 'Código do Notariado');
  assert.equal(claimLabel(parseClaims(CLAIMS)[1]), 'UU 40/2007 Art. 92, 108');
  assert.equal(formatParts(['92', '7', 'Annex', '108']), 'Art. 7, 92, 108 · Annex');
  assert.equal(formatParts(['Annex']), 'Annex');
  assert.equal(claimLabel({ outside_lontar: true, source: 'https://files.dre.pt/1s/2006/03/063a01/0000.pdf' }), 'Diário da República');
});

test('law list counts matching claims only, and leaves internal notes out', () => {
  const laws = lawList(parseClaims(CLAIMS));
  assert.deepEqual(laws, [{ law: 'UU 40/2007', tag: 'ID', parts: ['7'] }]);
  assert.ok(!JSON.stringify(laws).includes('internal'));
});

test('status.md: boxes and sign-off', () => {
  assert.equal(parseStatus(UNSIGNED).signedBy, '');
  const s = parseStatus(SIGNED);
  assert.equal(s.boxes.filter(b => b.done).length, 7);
  assert.equal(s.date, '2026-12-10');
  const na = parseStatus(SIGNED.replace('- [x] 2.', '- [n/a] 2.'));
  assert.equal(na.boxes.filter(b => b.done).length, 7, 'n/a counts as ticked');
  assert.equal(parseStatus(SIGNED.replace('- [x] 7.', '- [n/a] 7.')).signedBy, '', 'the sign-off cannot be n/a');
  assert.equal(parseDraftHash('· SHA-256 183ee5b8856d · taken'), '183ee5b8856d');
});

test('gate: passes only with every condition met', () => {
  const ok = { claims: [{ id: 'A', verdict: 'matches' }], status: parseStatus(SIGNED), draftHash: 'abc123abc123', contentHash: 'abc123abc123ff', usedClaims: ['A'] };
  assert.equal(gate(ok).pass, true);
  assert.equal(gate({ ...ok, status: parseStatus(UNSIGNED) }).pass, false);
  assert.equal(gate({ ...ok, contentHash: 'ffff' }).pass, false, 'text changed after the check');
  assert.equal(gate({ ...ok, claims: [{ id: 'A', verdict: 'partly' }] }).pass, false);
  assert.equal(gate({ ...ok, usedClaims: ['A', 'B'] }).pass, false, 'page cites an unknown claim');
  assert.equal(gate({ claims: null }).pass, false);
});

test('content files are valid, and together use all five answer types', () => {
  for (const [f, a] of articles) {
    assert.deepEqual(validate(a), [], f);
    assert.equal(`${a.slug}.json`, f);
  }
  assert.deepEqual([...new Set(articles.map(([, a]) => a.type))].sort(), [...TYPES].sort());
});

const preview = a => renderArticle(a, { mode: 'preview', check: { claims: [], laws: [], date: '' }, root: '../', whatsapp: '351000' });

test('preview pages: noindex, preview stamp, no "checked" claim, no "sworn"', () => {
  for (const [f, a] of articles) {
    const html = preview(a);
    assert.match(html, /noindex/, f);
    assert.match(html, /is-preview/, f);
    assert.doesNotMatch(html, /Checked against/, f);
    assert.doesNotMatch(html, /✓ /, f);
    assert.doesNotMatch(html, /sworn/i, f);
    assert.match(html, /https:\/\/wa\.me\/351000\?text=/, f);
    assert.match(html, /not legal advice/, f);
  }
});

test('"pick" puts every case in the HTML, so it works without JS', () => {
  const [, a] = articles.find(([, a]) => a.type === 'pick');
  const html = preview(a);
  for (const c of a.answer.cases) assert.ok(html.includes(c.result.replace(/&/g, '&amp;')), c.result);
});

test('publish: a cited claim that does not match stops the build', () => {
  const [, a] = articles.find(([, a]) => a.type === 'numbers');
  const claims = usedClaims(a).map(id => ({ id, verdict: 'matches', lontar_ref: 'idn-uu-2007-40#pasal-7@x' }));
  const check = { claims, laws: lawList(claims), date: '2026-12-10' };
  const html = renderArticle(a, { mode: 'publish', check, root: '../../', whatsapp: '351000' });
  assert.doesNotMatch(html, /noindex/);
  assert.match(html, /Checked against 1 law · 10 Dec 2026/);
  assert.match(html, /class="a-disclaimer">General information, not legal advice/);
  claims[0].verdict = 'partly';
  assert.throws(() => renderArticle(a, { mode: 'publish', check, root: '../../', whatsapp: '351000' }), /not "matches"/);
});

test('validate catches the wording rule and bad types', () => {
  const [, a] = articles[0];
  assert.ok(validate({ ...a, title: 'Sworn translation guide' }).some(e => /sworn/.test(e)));
  assert.ok(validate({ ...a, type: 'list' }).some(e => /unknown type/.test(e)));
});
