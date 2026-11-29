import Skeleton from './Skeleton';
import { getSeverityStyles } from '../lib/severity';
import { cardClasses } from '../lib/ui';

const CARDS = [
  { key: 'total', label: 'Total logs' },
  { key: 'errors', label: 'Errors', level: 'error' },
  { key: 'warnings', label: 'Warnings', level: 'warn' },
  { key: 'activeRules', label: 'Active alert rules' },
];

function StatValue({ value }) {
  if (value === undefined) return <Skeleton className="my-2 w-16" />;
  if (value === null) return <span title="Could not load this number">—</span>;
  return value.toLocaleString('en-US');
}

function SummaryCards({ stats }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {CARDS.map(({ key, label, level }) => (
        <div
          key={key}
          className={`${cardClasses} p-4 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700`}
        >
          <dt className="flex items-center gap-2 text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">
            {level && (
              <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${getSeverityStyles(level).dot}`} />
            )}
            {label}
          </dt>
          <dd className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
            <StatValue value={stats[key]} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default SummaryCards;
