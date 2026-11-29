import { getSeverityStyles } from '../lib/severity';

function LevelBadge({ level, className = '' }) {
  const { badge, dot } = getSeverityStyles(level);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${badge} ${className}`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />
      {level}
    </span>
  );
}

export default LevelBadge;
