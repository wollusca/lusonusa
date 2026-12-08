// Run: node --test site/tests
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { officeStatus, clock } from '../js/hours.js';
import { HOURS } from '../js/config.js';

const at = iso => officeStatus(new Date(iso), HOURS);
const wib = d => clock(d, 'Asia/Jakarta');
const lis = d => clock(d, 'Europe/Lisbon');

test('winter weekday, open: closes 16:00 Lisbon = 23:00 WIB', () => {
  const s = at('2026-12-08T11:30:00Z'); // Tue 8 Dec is a holiday; the open case is Wed 9 Dec
  assert.equal(s.open, false, '8 Dec (Imaculada Conceição) is a holiday');
  const w = at('2026-12-09T14:30:00Z'); // afternoon (mornings close for the 12:30 break)
  assert.equal(w.open, true);
  assert.equal(lis(w.closesAt), '16:00');
  assert.equal(wib(w.closesAt), '23:00');
});

test('summer weekday, open: closes 16:00 Lisbon = 22:00 WIB', () => {
  const s = at('2026-07-14T13:00:00Z'); // Tue 14:00 Lisbon (UTC+1), after the break
  assert.equal(s.open, true);
  assert.equal(lis(s.closesAt), '16:00');
  assert.equal(wib(s.closesAt), '22:00');
});

test('Friday 15:59 open, 16:00 closed until Monday 10:00', () => {
  assert.equal(at('2026-07-17T14:59:00Z').open, true);   // Fri 15:59 Lisbon
  const s = at('2026-07-17T15:00:00Z');                    // Fri 16:00 Lisbon
  assert.equal(s.open, false);
  assert.equal(s.nextOpen.toISOString(), '2026-07-20T09:00:00.000Z'); // Mon 10:00 Lisbon
  assert.equal(wib(s.nextOpen), '16:00');
});

test('before opening on a working day: opens today', () => {
  const s = at('2026-07-14T07:00:00Z'); // Tue 08:00 Lisbon
  assert.equal(s.open, false);
  assert.equal(s.nextOpenIsToday, true);
  assert.equal(lis(s.nextOpen), '10:00');
});

test('spring clock change (Sun 29 Mar 2026): next opening Mon 10:00 WEST = 09:00Z', () => {
  const s = at('2026-03-29T12:00:00Z');
  assert.equal(s.open, false);
  assert.equal(s.nextOpen.toISOString(), '2026-03-30T09:00:00.000Z');
  assert.equal(wib(s.nextOpen), '16:00');
});

test('autumn clock change (Sun 25 Oct 2026): next opening Mon 10:00 WET = 10:00Z', () => {
  const s = at('2026-10-25T12:00:00Z');
  assert.equal(s.nextOpen.toISOString(), '2026-10-26T10:00:00.000Z');
  assert.equal(wib(s.nextOpen), '17:00');
});

test('holiday then weekend: Thu 24 Dec 16:30 → Mon 28 Dec (Fri 25 Dec closed)', () => {
  const s = at('2026-12-24T16:30:00Z');
  assert.equal(s.open, false);
  assert.equal(s.nextOpen.toISOString(), '2026-12-28T10:00:00.000Z');
});

test('answer does not depend on the machine time zone', () => {
  const before = process.env.TZ;
  process.env.TZ = 'Pacific/Auckland';
  try { assert.equal(at('2026-07-14T10:00:00Z').open, true); } finally { process.env.TZ = before; }
});

// ── Lunch break 12:30–13:30 Lisbon ──
test('morning: open "until" the break starts (12:30 Lisbon = 19:30 WIB in winter)', () => {
  const s = at('2026-12-09T11:00:00Z');
  assert.equal(s.open, true); assert.equal(s.onBreak, false);
  assert.equal(lis(s.closesAt), '12:30'); assert.equal(wib(s.closesAt), '19:30');
});

test('during the break: closed, on break, back today at 13:30', () => {
  for (const iso of ['2026-12-09T12:30:00Z', '2026-12-09T13:00:00Z', '2026-12-09T13:29:00Z']) {
    const s = at(iso);
    assert.equal(s.open, false); assert.equal(s.onBreak, true); assert.equal(s.nextOpenIsToday, true);
    assert.equal(lis(s.nextOpen), '13:30'); assert.equal(wib(s.nextOpen), '20:30');
  }
});

test('after the break: open until 16:00; summer break is 18:30–19:30 WIB', () => {
  const s = at('2026-12-09T13:30:00Z');
  assert.equal(s.open, true); assert.equal(lis(s.closesAt), '16:00');
  const summer = at('2026-07-15T11:45:00Z'); // 12:45 WEST
  assert.equal(summer.onBreak, true); assert.equal(wib(summer.nextOpen), '19:30');
});

test('no break on weekends: Saturday lunchtime is plain closed', () => {
  const s = at('2026-12-12T13:00:00Z');
  assert.equal(s.onBreak, false); assert.equal(s.open, false);
});
