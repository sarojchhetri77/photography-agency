const RAD = Math.PI / 180;
const DAY = 86_400_000;
/** Julian date of the Unix epoch, less that of the J2000 epoch the equations count from. */
const EPOCH = 2440587.5 - 2451545;

/**
 * Sunrise and sunset for the day around `now`, from the standard sunrise
 * equation (good to a minute or two, which is all a sentence needs). Null where
 * the sun doesn't rise or set that day.
 */
export function sunTimes(now: Date, latitude: number, longitude: number): { rise: Date; set: Date } | null {
  const west = -longitude / 360;
  const cycle = Math.round(now.getTime() / DAY + EPOCH - 0.0009 - west);
  const noon = cycle + 0.0009 + west;
  const anomaly = (357.5291 + 0.98560028 * noon) * RAD;
  const centre = 1.9148 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly) + 0.0003 * Math.sin(3 * anomaly);
  const ecliptic = anomaly + (centre + 180 + 102.9372) * RAD;
  const transit = noon + 0.0053 * Math.sin(anomaly) - 0.0069 * Math.sin(2 * ecliptic);
  const declination = Math.asin(Math.sin(ecliptic) * Math.sin(23.44 * RAD));
  // -0.833°: the top edge of the sun on the horizon, refraction included.
  const cosHour =
    (Math.sin(-0.833 * RAD) - Math.sin(latitude * RAD) * Math.sin(declination)) / (Math.cos(latitude * RAD) * Math.cos(declination));
  if (Math.abs(cosHour) > 1) return null;
  const half = Math.acos(cosHour) / (2 * Math.PI);
  const toDate = (days: number) => new Date((days - EPOCH) * DAY);
  return { rise: toDate(transit - half), set: toDate(transit + half) };
}
