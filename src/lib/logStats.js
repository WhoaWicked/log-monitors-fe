import { LEVELS, getLevelKey } from './severity';

const MINUTE_MS = 60000;
// How far ahead of this machine's clock a row may be and still be plotted
const MAX_CLOCK_SKEW_MS = 5 * MINUTE_MS;

// Longer ranges use wider buckets so the bars stay readable.
// `tickMinutes` places the axis labels on round clock times.
export const STATS_RANGES = [
  { key: '15m', minutes: 15, bucketMinutes: 1, tickMinutes: 3, period: '15 minutes' },
  { key: '1h', minutes: 60, bucketMinutes: 1, tickMinutes: 10, period: '60 minutes' },
  { key: '6h', minutes: 360, bucketMinutes: 5, tickMinutes: 60, period: '6 hours' },
  { key: '24h', minutes: 1440, bucketMinutes: 15, tickMinutes: 180, period: '24 hours' },
];

export const DEFAULT_STATS_RANGE = STATS_RANGES.find((range) => range.key === '1h');

// Turns rows of { bucket, level, count } (one per minute and level) into one
// point per time bucket, { time, error, warn, info, debug }, adding up the
// counts that share a bucket. Buckets without logs are zeros, so the time axis
// stays continuous.
export function toSeries(rows, { minutes, bucketMinutes = 1, now }) {
  const bucketMs = bucketMinutes * MINUTE_MS;
  // Every real UTC offset is a multiple of 15 minutes, so buckets up to that
  // size also start on round local clock times
  const floorToBucket = (time) => Math.floor(time / bucketMs) * bucketMs;
  const latestAllowed = Math.floor(now / MINUTE_MS) * MINUTE_MS + MAX_CLOCK_SKEW_MS;

  // Skips unreadable (NaN) and far-future rows
  const usable = rows
    .map((row) => ({ ...row, time: Date.parse(row.bucket) }))
    .filter((row) => row.time <= latestAllowed);

  // The backend selects timestamp > now - minutes, so the oldest bucket is partial
  const start = floorToBucket(now - minutes * MINUTE_MS);
  const end = floorToBucket(Math.max(now, ...usable.map((row) => row.time)));

  const series = [];
  for (let time = start; time <= end; time += bucketMs) {
    series.push({ time, ...Object.fromEntries(LEVELS.map((level) => [level, 0])) });
  }

  for (const { time, level, count } of usable) {
    const point = series[(floorToBucket(time) - start) / bucketMs];
    if (point) point[getLevelKey(level)] += count;
  }

  return series;
}

// Times of the points that fall on a multiple of `tickMinutes` on the local clock
export function getClockTicks(series, tickMinutes) {
  return series
    .map((point) => point.time)
    .filter((time) => {
      const date = new Date(time);
      return (date.getHours() * 60 + date.getMinutes()) % tickMinutes === 0;
    });
}

// Local time as HH:mm
export function formatClock(time) {
  const date = new Date(time);
  const pad = (value) => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// A bucket as "HH:mm", or "HH:mm–HH:mm" when it spans more than one minute
export function formatBucket(time, bucketMinutes) {
  if (bucketMinutes === 1) return formatClock(time);
  return `${formatClock(time)}–${formatClock(time + bucketMinutes * MINUTE_MS)}`;
}

// e.g. "minute" or "5 minutes"
export function describeBucket(bucketMinutes) {
  return bucketMinutes === 1 ? 'minute' : `${bucketMinutes} minutes`;
}
