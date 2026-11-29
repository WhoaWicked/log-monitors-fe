const UNITS = [
  { suffix: 'd', seconds: 86400 },
  { suffix: 'h', seconds: 3600 },
  { suffix: 'm', seconds: 60 },
];

// Returns e.g. "2m ago", or null when the timestamp cannot be parsed.
// Anything under a minute (including slight clock skew into the future)
// reads as "just now".
export function formatRelativeTime(timestamp, now) {
  const time = Date.parse(timestamp);
  if (Number.isNaN(time)) return null;

  const elapsedSeconds = Math.floor((now - time) / 1000);
  const unit = UNITS.find(({ seconds }) => elapsedSeconds >= seconds);
  if (!unit) return 'just now';

  return `${Math.floor(elapsedSeconds / unit.seconds)}${unit.suffix} ago`;
}
