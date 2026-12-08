// The sun on the bridge cable. Pure: same answer everywhere, testable in Node.
//
// The sun crosses the bridge from the Jakarta tower (east, right) to the Lisbon tower (west, left),
// on Lisbon's real day, with the main span matched to the office hours:
//   Lisbon sunrise → opening   right side span   (x 998 → 750)
//   opening → closing          main span         (x 750 → 250)   "sun between the towers = we're open"
//   closing → Lisbon sunset    left side span    (x 250 → 2)
//   sunset → sunrise           night: no sun, the bridge goes to night mode
// Cable coordinates are the SVG's 0–1000 box (towers at 250 and 750; ends at 2 and 998).

import { sunTimes } from './sun.js';
import { partsIn, zonedInstant } from './hours.js';

export const CABLE = { east: 998, jktTower: 750, lisTower: 250, west: 2 };

const lerp = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));

/**
 * @returns {{ night: true } | { night: false, x: number, span: 'east'|'main'|'west', workday: boolean, closed: boolean }}
 *   workday is false on weekends and holidays. closed is true then, and also during a break:
 *   the sun keeps crossing, but it is drawn hollow.
 */
export function bridgeSun(date, hours, place) {
  const t = +date;
  const p = partsIn(date, hours.zone);
  const { sunrise, sunset } = sunTimes(date, place);
  if (!sunrise || t < +sunrise || t > +sunset) return { night: true };

  const open = +zonedInstant(p.y, p.m, p.d, ...hours.open, hours.zone);
  const close = +zonedInstant(p.y, p.m, p.d, ...hours.close, hours.zone);
  const workday = hours.days.includes(p.weekday) && !hours.holidays.includes(p.ymd);
  const mins = p.h * 60 + p.min, toM = ([h, m]) => h * 60 + m;
  const closed = !workday || (hours.breaks || []).some(b => mins >= toM(b.from) && mins < toM(b.to));
  // Guard: if a season ever puts sunrise after opening (or sunset before closing), the side span just has no time.
  const rise = Math.min(+sunrise, open), set = Math.max(+sunset, close);

  if (t < open) return { night: false, span: 'east', workday, closed, x: lerp(CABLE.east, CABLE.jktTower, (t - rise) / (open - rise)) };
  if (t < close) return { night: false, span: 'main', workday, closed, x: lerp(CABLE.jktTower, CABLE.lisTower, (t - open) / (close - open)) };
  return { night: false, span: 'west', workday, closed, x: lerp(CABLE.lisTower, CABLE.west, (t - close) / (set - close)) };
}

// Stars for night mode: fixed positions (so they never jump between visits), as % of the sky box.
// Kept clear of the clock labels in the top corners.
export const STARS = [
  [8, 48, 0], [17, 30, 1.3], [31, 56, 2.1], [38, 26, .6], [46, 44, 1.8], [54, 18, .3],
  [61, 52, 2.6], [68, 34, 1.1], [77, 58, .9], [86, 40, 2.3], [93, 62, 1.6], [24, 68, 2.9],
]; // [left %, top %, blink delay s]
