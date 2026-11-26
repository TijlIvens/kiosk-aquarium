// How dark the aquarium should be, from the real position of the sun.
// Sun altitude follows the SunCalc formulas (low-precision solar position).

/** Location whose sky the aquarium follows (Brussels). */
export const LATITUDE = 50.85;
export const LONGITUDE = 4.35;

/** Fully light above this sun altitude (degrees)… */
const DAY_ALTITUDE = 4;
/** …and fully dark below this one (a bit past civil twilight). */
const NIGHT_ALTITUDE = -8;

const RAD = Math.PI / 180;
const DAY_MS = 86_400_000;
const J1970 = 2440588;
const J2000 = 2451545;
const OBLIQUITY = RAD * 23.4397;

/** Sun altitude in degrees above the horizon. */
export function sunAltitude(date: Date, lat = LATITUDE, lon = LONGITUDE): number {
  const d = date.valueOf() / DAY_MS - 0.5 + J1970 - J2000;
  const M = RAD * (357.5291 + 0.98560028 * d);
  const C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const L = M + C + RAD * 102.9372 + Math.PI;
  const dec = Math.asin(Math.sin(OBLIQUITY) * Math.sin(L));
  const ra = Math.atan2(Math.sin(L) * Math.cos(OBLIQUITY), Math.cos(L));
  const lw = RAD * -lon;
  const phi = RAD * lat;
  const H = RAD * (280.16 + 360.9856235 * d) - lw - ra;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  return alt / RAD;
}

/** 0 = day, 1 = night, smoothly in between during dusk and dawn. */
export function darknessAt(date: Date): number {
  const t = (DAY_ALTITUDE - sunAltitude(date)) / (DAY_ALTITUDE - NIGHT_ALTITUDE);
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}
