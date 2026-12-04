// Testing tool, loaded only with ?time in the URL (e.g. /site/?time or /site/?time=13:00&date=06-22).
// A compact bar pinned to the top of the screen: drag the slider to set Lisbon time, Play runs a whole day.
// It drives the real page through LUSONUSA.setTime, so the clocks, status, sun and night mode all follow.

import { HOURS } from './config.js';
import { partsIn, zonedInstant, clock } from './hours.js';

const Z = HOURS.zone;

export function initTimebar(api) {
  const q = new URLSearchParams(location.search);
  const now = partsIn(new Date(), Z);
  let [mo, day] = (q.get('date') || `${now.m}-${now.d}`).split('-').map(Number);
  const start = (q.get('time') || '').match(/^(\d{1,2}):(\d{2})$/);
  let minute = start ? +start[1] * 60 + +start[2] : now.h * 60 + now.min;
  let raf = 0;

  const bar = document.createElement('div');
  bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Time tester');
  bar.innerHTML = `
    <style>
      .tb { position: fixed; z-index: 100; left: 8px; right: 8px; top: 8px; display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center;
        padding: 8px 10px; background: #141823; color: #fff; border-radius: 12px; font: 600 14px/1.2 var(--m); box-shadow: 0 8px 24px rgba(0,0,0,.25); }
      .tb button { min-height: 40px; padding: 0 12px; border-radius: 8px; border: 1px solid #3a4256; background: #232a3b; color: #fff; font: inherit; cursor: pointer; }
      .tb button[aria-pressed="true"] { background: var(--gold); color: #141823; border-color: var(--gold); }
      .tb input { width: 100%; accent-color: var(--gold); min-height: 40px; }
      .tb .row { grid-column: 1 / -1; display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .tb output { white-space: nowrap; }
    </style>
    <div class="tb">
      <button data-play>Play</button>
      <input type="range" min="0" max="1439" step="1" aria-label="Lisbon time">
      <output></output>
      <div class="row">
        <button data-at="480">08:00</button><button data-at="600">10:00</button><button data-at="780">13:00</button>
        <button data-at="960">16:00</button><button data-at="1260">21:00</button>
        <button data-date="today">Today</button><button data-date="6-22">22 Jun</button><button data-date="12-12">Sat 12 Dec</button>
        <button data-live>Live</button>
      </div>
    </div>`;
  document.body.append(bar);
  const slider = bar.querySelector('input'), out = bar.querySelector('output'), play = bar.querySelector('[data-play]');

  const apply = () => {
    const y = partsIn(new Date(), Z).y;
    const d = zonedInstant(y, mo, day, Math.floor(minute / 60), minute % 60, Z);
    slider.value = minute;
    out.textContent = `${clock(d, Z)} LIS · ${clock(d, HOURS.otherZone)} JKT`;
    bar.querySelectorAll('[data-date]').forEach(b => {
      const [bm, bd] = b.dataset.date === 'today' ? [now.m, now.d] : b.dataset.date.split('-').map(Number);
      b.setAttribute('aria-pressed', String(bm === mo && bd === day));
    });
    api.setTime(d);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = 'Play'; };

  slider.addEventListener('input', () => { stop(); minute = +slider.value; apply(); });
  bar.querySelectorAll('[data-at]').forEach(b => b.addEventListener('click', () => { stop(); minute = +b.dataset.at; apply(); }));
  bar.querySelectorAll('[data-date]').forEach(b => b.addEventListener('click', () => {
    [mo, day] = b.dataset.date === 'today' ? [now.m, now.d] : b.dataset.date.split('-').map(Number); apply();
  }));
  bar.querySelector('[data-live]').addEventListener('click', () => {
    stop(); const n = partsIn(new Date(), Z); [mo, day] = [n.m, n.d]; minute = n.h * 60 + n.min; api.setTime(null);
    slider.value = minute; out.textContent = 'live'; bar.querySelectorAll('[data-date]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  });
  play.addEventListener('click', () => {
    if (raf) return stop();
    play.textContent = 'Stop';
    let last = performance.now();
    const step = t => { minute = (minute + (t - last) / 15000 * 1440) % 1440; last = t; const m = minute; minute = Math.floor(m); apply(); minute = m; raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  });
  apply();
}
