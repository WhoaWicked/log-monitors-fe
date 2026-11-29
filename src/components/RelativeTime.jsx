import { formatRelativeTime } from '../lib/time';

function RelativeTime({ timestamp, now, className }) {
  const label = formatRelativeTime(timestamp, now);
  if (label === null) return <span className={className}>—</span>;

  return (
    <time dateTime={timestamp} title={new Date(timestamp).toLocaleString()} className={className}>
      {label}
    </time>
  );
}

export default RelativeTime;
