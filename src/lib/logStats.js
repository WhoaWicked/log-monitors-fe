import { LEVELS, getLevelKey } from './severity';

const MINUTE_MS = 60000;
// How far ahead of this machine's clock a bucket may be and still be plotted
const MAX_CLOCK_SKEW_MINUTES = 5;

const floorToMinute = (time) => Math.floor(time / MINUTE_MS) * MINUTE_MS;

// Turns rows of { bucket, level, count } (one per minute and level) into one
// point per minute, { time, error, warn, info, debug }, with zeros for minutes
// that have no logs so the time axis stays continuous.
export function toMinuteSeries(rows, { minutes, now }) {
  // The backend selects timestamp > now - minutes, so the oldest minute is partial
  const start = floorToMinute(now - minutes * MINUTE_MS);

  let end = floorToMinute(now);
  const latestAllowed = end + MAX_CLOCK_SKEW_MINUTES * MINUTE_MS;
  const parsed = rows.map((row) => ({ ...row, time: floorToMinute(Date.parse(row.bucket)) }));
  for (const { time } of parsed) {
    // Skips unparseable (NaN) and far-future buckets
    if (time <= latestAllowed) end = Math.max(end, time);
  }

  const series = [];
  for (let time = start; time <= end; time += MINUTE_MS) {
    series.push({ time, ...Object.fromEntries(LEVELS.map((level) => [level, 0])) });
  }

  for (const { time, level, count } of parsed) {
    const point = series[(time - start) / MINUTE_MS];
    if (point) point[getLevelKey(level)] += count;
  }

  return series;
}

// Local time as HH:mm
export function formatClock(time) {
  const date = new Date(time);
  const pad = (value) => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
