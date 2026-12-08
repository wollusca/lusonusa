import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS, DRAFT, t } from '../js/strings.js';

const keys = l => Object.keys(STRINGS[l]).sort();

test('PT and ID have exactly the same keys as EN', () => {
  assert.deepEqual(keys('pt'), keys('en'), 'pt differs from en');
  assert.deepEqual(keys('id'), keys('en'), 'id differs from en');
});

test('no empty strings', () => {
  for (const l of Object.keys(STRINGS)) for (const [k, v] of Object.entries(STRINGS[l])) assert.ok(v.trim(), `${l}.${k} is empty`);
});

test('placeholders match across languages', () => {
  const ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const k of keys('en')) for (const l of ['pt', 'id']) assert.equal(ph(STRINGS[l][k]), ph(STRINGS.en[k]), `${l}.${k}`);
});

test('every DRAFT key exists', () => {
  for (const k of DRAFT) assert.ok(k in STRINGS.en, `DRAFT lists unknown key ${k}`);
});

test('every data-i18n key in index.html exists', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const used = [...html.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)].flatMap(m => m[1].split(';').map(p => p.split(':').pop()));
  for (const k of used) assert.ok(k in STRINGS.en, `index.html uses unknown key ${k}`);
});

test('t() fills placeholders and falls back to English', () => {
  assert.equal(t('pt', 'status.open', { lis: '16:00', jkt: '23:00' }), 'Aberto agora, até às 16:00 em Lisboa / 23:00 em Jacarta');
  assert.equal(t('xx', 'hero.cta'), STRINGS.en['hero.cta']);
});
