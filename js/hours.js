// Office-hours status as a pure function of an instant and a config.
// Never uses the visitor's own time zone, so it gives the same answer everywhere.

const DAY = 864e5;

/** Wall-clock parts of `date` in `zone`. */
export function partsIn(date, zone) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23',
  }).formatToParts(date).map(x => [x.type, x.value]));
  const iso = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday) + 1;
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, weekday: iso, ymd: `${p.year}-${p.month}-${p.day}` };
}

/** Offset of `zone` from UTC at `date`, in minutes. */
function offsetMin(date, zone) {
  const p = partsIn(date, zone);
  return (Date.UTC(p.y, p.m - 1, p.d, p.h, p.min) - Math.floor(date.getTime() / 6e4) * 6e4) / 6e4;
}

/** The instant when the wall clock in `zone` reads y-m-d h:min. */
export function zonedInstant(y, m, d, h, min, zone) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  let t = guess - offsetMin(new Date(guess), zone) * 6e4;
  t = guess - offsetMin(new Date(t), zone) * 6e4; // second pass settles clock-change days
  return new Date(t);
}

const isWorkingDay = (p, cfg) => cfg.days.includes(p.weekday) && !cfg.holidays.includes(p.ymd);

/**
 * @returns {{ open: boolean, closesAt: Date|null, nextOpen: Date|null, nextOpenIsToday: boolean }}
 *   closesAt is set when open; nextOpen is set when closed.
 */
export function officeStatus(date, cfg) {
  const now = partsIn(date, cfg.zone);
  const mins = now.h * 60 + now.min;
  const openM = cfg.open[0] * 60 + cfg.open[1], closeM = cfg.close[0] * 60 + cfg.close[1];

  const toM = ([h, m]) => h * 60 + m;
  const breaks = cfg.breaks || [];

  if (isWorkingDay(now, cfg) && mins >= openM && mins < closeM) {
    const br = breaks.find(b => mins >= toM(b.from) && mins < toM(b.to));
    if (br) { // on a break: back at the end of it, today
      return { open: false, onBreak: true, closesAt: null, nextOpen: zonedInstant(now.y, now.m, now.d, ...br.to, cfg.zone), nextOpenIsToday: true };
    }
    // Open: "until" the next break start or closing, whichever comes first.
    const next = breaks.map(b => b.from).filter(f => toM(f) > mins && toM(f) < closeM).sort((a, b) => toM(a) - toM(b))[0] || cfg.close;
    return { open: true, onBreak: false, closesAt: zonedInstant(now.y, now.m, now.d, ...next, cfg.zone), nextOpen: null, nextOpenIsToday: false };
  }
  // Walk forward day by day (noon avoids clock-change edges) to the next working day's opening.
  const startNoon = zonedInstant(now.y, now.m, now.d, 12, 0, cfg.zone).getTime();
  for (let i = 0; i < 30; i++) {
    const p = partsIn(new Date(startNoon + i * DAY), cfg.zone);
    if (!isWorkingDay(p, cfg)) continue;
    if (i === 0 && mins >= openM) continue; // today's opening has passed
    return { open: false, onBreak: false, closesAt: null, nextOpen: zonedInstant(p.y, p.m, p.d, ...cfg.open, cfg.zone), nextOpenIsToday: i === 0 };
  }
  return { open: false, onBreak: false, closesAt: null, nextOpen: null, nextOpenIsToday: false };
}

/** "HH:MM" of `date` in `zone`. */
export const clock = (date, zone) => {
  const p = partsIn(date, zone);
  return `${String(p.h).padStart(2, '0')}:${String(p.min).padStart(2, '0')}`;
};
