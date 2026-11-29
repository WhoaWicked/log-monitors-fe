import { getSeverityStyles } from '../lib/severity';

// `compact` is the log table's look: one fixed width and a hairline border
function LevelBadge({ level, compact = false }) {
  const { badge, tag, dot } = getSeverityStyles(level);
  const look = compact ? `w-18 justify-center gap-1 border ${tag}` : `gap-1.5 ring-1 ring-inset ${badge}`;

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium uppercase ${look}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
      {level}
    </span>
  );
}

export default LevelBadge;
