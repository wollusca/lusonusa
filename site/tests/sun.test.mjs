import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sunTimes, skyPhase, subsolarLongitude } from '../js/sun.js';
import { PLACES } from '../js/config.js';
import { clock } from '../js/hours.js';

// Reference times from published almanac tables (timeanddate.com style), allowed ±4 minutes.
const near = (d, zone, hhmm) => {
  const [h, m] = clock(d, zone).split(':').map(Number), [eh, em] = hhmm.split(':').map(Number);
  assert.ok(Math.abs(h * 60 + m - (eh * 60 + em)) <= 4, `${clock(d, zone)} not within 4 min of ${hhmm}`);
};

test('Lisbon winter: sunrise ~07:39, sunset ~17:14, 9h36 of daylight (4 Dec)', () => {
  const s = sunTimes(new Date('2026-12-04T12:00:00Z'), PLACES.lisbon);
  near(s.sunrise, 'Europe/Lisbon', '07:39'); near(s.sunset, 'Europe/Lisbon', '17:14');
  assert.ok(Math.abs((s.sunset - s.sunrise) / 6e4 - 576) <= 4);
});

test('Lisbon summer: sunrise ~06:12, sunset ~21:05 WEST (21 Jun)', () => {
  const s = sunTimes(new Date('2026-06-21T12:00:00Z'), PLACES.lisbon);
  near(s.sunrise, 'Europe/Lisbon', '06:12'); near(s.sunset, 'Europe/Lisbon', '21:05');
});

test('Jakarta: near-equal days all year (~05:30 / ~17:50 WIB in Dec)', () => {
  const s = sunTimes(new Date('2026-12-04T05:00:00Z'), PLACES.jakarta);
  near(s.sunrise, 'Asia/Jakarta', '05:28'); near(s.sunset, 'Asia/Jakarta', '17:55');
});

test('skyPhase: Lisbon noon is mid-day; Jakarta at the same moment is night', () => {
  const t = new Date('2026-12-04T12:28:00Z');
  const lis = skyPhase(t, PLACES.lisbon), jkt = skyPhase(t, PLACES.jakarta);
  assert.equal(lis.day, true); assert.ok(Math.abs(lis.progress - 0.5) < 0.03);
  assert.equal(jkt.day, false); assert.ok(jkt.progress > 0 && jkt.progress < 1);
});

test('skyPhase before dawn counts from yesterday\'s sunset', () => {
  const p = skyPhase(new Date('2026-12-04T06:00:00Z'), PLACES.lisbon); // 06:00 Lisbon, dark
  assert.equal(p.day, false); assert.ok(p.progress > 0.8 && p.progress < 1);
});

test('subsolar longitude: ~0° near 12:00 UTC, moves west 15° an hour', () => {
  const a = subsolarLongitude(new Date('2026-12-04T12:00:00Z'));
  const b = subsolarLongitude(new Date('2026-12-04T13:00:00Z'));
  assert.ok(Math.abs(a + 2.4) < 1, String(a)); // early Dec the sun runs ~9.7 min fast, so at 12:00 UTC it is already ~2.4° west
  assert.ok(Math.abs(a - b - 15) < 0.1);
});

// ── The sun on the bridge cable (js/sky.js) ──
import { bridgeSun, CABLE } from '../js/sky.js';
import { HOURS } from '../js/config.js';
const sunAt = iso => bridgeSun(new Date(iso), HOURS, PLACES.lisbon);

test('bridge sun: opening puts it on the Jakarta tower, closing on the Lisbon tower', () => {
  // Wed 9 Dec 2026, Lisbon = UTC in winter
  assert.equal(Math.round(sunAt('2026-12-09T10:00:00Z').x), CABLE.jktTower);
  assert.equal(sunAt('2026-12-09T10:00:00Z').span, 'main');
  assert.equal(Math.round(sunAt('2026-12-09T13:00:00Z').x), 500);
  assert.equal(sunAt('2026-12-09T16:00:00Z').span, 'west');
  assert.equal(Math.round(sunAt('2026-12-09T16:00:00Z').x), CABLE.lisTower);
});

test('bridge sun: morning on the east side span, night after Lisbon sunset', () => {
  const m = sunAt('2026-12-09T08:30:00Z');
  assert.equal(m.span, 'east'); assert.ok(m.x < CABLE.east && m.x > CABLE.jktTower);
  assert.equal(sunAt('2026-12-09T17:30:00Z').night, true); // sunset ~17:14
  assert.equal(sunAt('2026-12-09T07:00:00Z').night, true); // sunrise ~07:43
});

test('bridge sun: summer evenings stay light until ~21:05 Lisbon (WEST)', () => {
  const e = sunAt('2026-06-22T19:30:00Z'); // 20:30 WEST
  assert.equal(e.night, false); assert.equal(e.span, 'west'); assert.ok(e.x > CABLE.west && e.x < CABLE.lisTower);
  assert.equal(sunAt('2026-06-22T20:30:00Z').night, true); // 21:30 WEST
});

test('bridge sun: weekends and holidays still have a sun, flagged as not a workday', () => {
  assert.equal(sunAt('2026-12-12T12:00:00Z').workday, false); // Saturday
  assert.equal(sunAt('2026-12-08T12:00:00Z').workday, false); // holiday
  assert.equal(sunAt('2026-12-09T12:00:00Z').workday, true);
});

test('bridge sun: hollow (closed) during the lunch break, solid either side', () => {
  assert.equal(sunAt('2026-12-09T12:29:00Z').closed, false);
  assert.equal(sunAt('2026-12-09T12:30:00Z').closed, true);
  assert.equal(sunAt('2026-12-09T13:29:00Z').closed, true);
  assert.equal(sunAt('2026-12-09T13:30:00Z').closed, false);
  assert.equal(sunAt('2026-12-12T11:00:00Z').closed, true); // Saturday
});
