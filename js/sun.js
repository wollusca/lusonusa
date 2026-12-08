// Where the sun is, for the clocks. Pure functions, no network, no updates needed:
// sunrise and sunset are worked out from the date and the city's position (NOAA solar equations,
// accurate to a minute or two), so they follow the seasons on their own.

const RAD = Math.PI / 180;
const DAY = 864e5;

// Equation of time (minutes) and solar declination (radians) at an instant.
function solar(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const yearDays = (Date.UTC(date.getUTCFullYear() + 1, 0, 1) - start) / DAY;
  const g = 2 * Math.PI / yearDays * ((date - start) / DAY); // fractional year
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g)
    + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  return { eqTime, decl };
}

/** Sunrise, solar noon and sunset for the local solar day that contains `date`, at { lat, lon } (degrees, east positive). */
export function sunTimes(date, { lat, lon }) {
  // Solar noon nearest to `date`: start from noon by longitude, then refine with that day's equation of time.
  const localSolarOffset = lon / 15 * 36e5;                     // ms
  const dayStart = Math.floor((+date + localSolarOffset) / DAY) * DAY - localSolarOffset; // local solar midnight, UTC ms
  let noon = dayStart + DAY / 2;
  const { eqTime, decl } = solar(new Date(noon));
  noon -= eqTime * 6e4;
  const cosH = Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(decl)) - Math.tan(lat * RAD) * Math.tan(decl);
  if (cosH > 1) return { sunrise: null, noon: new Date(noon), sunset: null, polar: 'night' };
  if (cosH < -1) return { sunrise: null, noon: new Date(noon), sunset: null, polar: 'day' };
  const half = Math.acos(cosH) / RAD * 4 * 6e4;                // half the day length, ms
  return { sunrise: new Date(noon - half), noon: new Date(noon), sunset: new Date(noon + half), polar: null };
}

/**
 * Where we are in the day or the night, for drawing a sun or moon on an arc.
 * Returns { day: boolean, progress: 0..1 }: progress runs sunrise → sunset by day, sunset → sunrise by night.
 */
export function skyPhase(date, place) {
  const t = +date;
  const today = sunTimes(date, place);
  if (today.polar) return { day: today.polar === 'day', progress: 0.5 };
  const rise = +today.sunrise, set = +today.sunset;
  if (t >= rise && t <= set) return { day: true, progress: (t - rise) / (set - rise) };
  if (t > set) { // evening: night runs to tomorrow's sunrise
    const next = +sunTimes(new Date(t + DAY), place).sunrise;
    return { day: false, progress: (t - set) / (next - set) };
  }
  const prevSet = +sunTimes(new Date(t - DAY), place).sunset; // before dawn: night started at yesterday's sunset
  return { day: false, progress: (t - prevSet) / (rise - prevSet) };
}

/** Longitude (degrees, east positive, −180..180) where the sun is overhead right now. */
export function subsolarLongitude(date) {
  const { eqTime } = solar(date);
  const utcMin = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  const lon = -(utcMin - 720 + eqTime) / 4;
  return ((lon + 540) % 360) - 180;
}
