import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OLD = ['index.html', 'indonesia-visa-guide-2026.html', 'nif-niss-aima-portugal-guide.html', 'pt-pma-indonesia-setup.html', 'sworn-translation-notary-guide.html'];

test('every old article address is a redirect to a page that exists', () => {
  assert.deepEqual(readdirSync(join(ROOT, 'articles')).sort(), [...OLD].sort());
  for (const f of OLD) {
    const html = readFileSync(join(ROOT, 'articles', f), 'utf8');
    const to = html.match(/url=([^"]+)"/)[1];
    assert.match(html, new RegExp(`rel="canonical" href="${to.replace(/[.?*+^$()[\]{}|\\]/g, '\\$&')}"`), f);
    assert.match(html, /noindex/, f);
    assert.doesNotMatch(html.replace(/sworn-translation-notary-guide/g, ''), /sworn/i, f);
    const target = to.split('#')[0];
    const file = join(ROOT, 'articles', target, target.endsWith('/') ? 'index.html' : '');
    assert.ok(existsSync(file), `${f} → ${to}: no page there`);
  }
});

test('old guides that have not passed the check point to the guides list, not to a page', () => {
  const visa = readFileSync(join(ROOT, 'articles', 'indonesia-visa-guide-2026.html'), 'utf8');
  assert.match(visa, /url=\.\.\/#guides"/);
});

test('the homepage lists exactly the guides the build published', () => {
  const src = readFileSync(join(ROOT, 'guides', 'guides.js'), 'utf8');
  const list = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
  const built = readdirSync(join(ROOT, 'guides'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
  assert.deepEqual(list.map(g => g.slug).sort(), built);
  const home = readFileSync(join(ROOT, 'index.html'), 'utf8');
  assert.match(home, /src="guides\/guides\.js"/);
  assert.doesNotMatch(home, /\.\.\/(assets|articles)\//);
});
