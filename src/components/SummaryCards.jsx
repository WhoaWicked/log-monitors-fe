import { Link } from 'react-router-dom';
import Skeleton from './Skeleton';
import { getSeverityStyles } from '../lib/severity';
import { focusRing } from '../lib/ui';

// `filter` is the level the card applies to the log table; `to` makes it a link instead
const CARDS = [
  { key: 'total', label: 'Total logs', filter: '', hint: 'View all', tone: 'brand' },
  { key: 'errors', label: 'Errors', level: 'error', filter: 'error', hint: 'View errors', tone: 'error' },
  { key: 'warnings', label: 'Warnings', level: 'warn', filter: 'warn', hint: 'View warnings', tone: 'warn' },
  { key: 'activeRules', label: 'Active alert rules', to: '/alert-rules', hint: 'Manage rules', tone: 'neutral' },
];

const TONES = {
  brand: {
    hover: 'group-hover:border-brand-300 group-hover:shadow-brand-500/15 dark:group-hover:border-brand-500/50',
    active: 'border-brand-600 ring-1 ring-brand-600 group-hover:shadow-brand-500/15 dark:border-brand-400 dark:ring-brand-400',
    hint: 'text-brand-700 dark:text-brand-300',
  },
  error: {
    hover: 'group-hover:border-red-300 group-hover:shadow-red-500/15 dark:group-hover:border-red-500/50',
    active: 'border-red-500 ring-1 ring-red-500 group-hover:shadow-red-500/15 dark:border-red-400 dark:ring-red-400',
    hint: 'text-red-700 dark:text-red-400',
  },
  warn: {
    hover: 'group-hover:border-amber-300 group-hover:shadow-amber-500/20 dark:group-hover:border-amber-500/50',
    active: 'border-amber-500 ring-1 ring-amber-500 group-hover:shadow-amber-500/20 dark:border-amber-400 dark:ring-amber-400',
    hint: 'text-amber-700 dark:text-amber-400',
  },
  neutral: {
    hover: 'group-hover:border-slate-300 group-hover:shadow-slate-500/20 dark:group-hover:border-slate-500/60',
    hint: 'text-slate-600 dark:text-slate-300',
  },
};

const idleBorderClasses = 'border-zinc-200 dark:border-zinc-800';

// Hover styles follow the stationary list item, so the lifted card cannot slip out from under the pointer
const cardBaseClasses = `flex h-full w-full flex-col rounded-lg border bg-white p-4 text-left shadow-xs transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md dark:bg-zinc-900/50 ${focusRing} dark:focus-visible:ring-brand-500`;

function StatValue({ value }) {
  if (value === undefined) return <Skeleton className="my-2 w-16" />;
  if (value === null) return <span title="Could not load this number">—</span>;
  return value.toLocaleString('en-US');
}

function CardContent({ label, level, hint, tone, value }) {
  return (
    <>
      <span className="flex items-center gap-2 text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">
        {level && (
          <span
            aria-hidden="true"
            className={`size-2 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-150 ${getSeverityStyles(level).dot}`}
          />
        )}
        {label}
      </span>
      <span className="mt-2 flex items-end justify-between gap-2">
        <span className="min-w-0 flex-1 text-2xl font-semibold tracking-tight tabular-nums">
          <StatValue value={value} />
        </span>
        {/* Narrow cards have no room for it, and touch screens have no hover */}
        <span
          className={`text-xs font-medium whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-has-focus-visible:opacity-100 max-sm:sr-only ${tone.hint}`}
        >
          {hint} <span aria-hidden="true">→</span>
        </span>
      </span>
    </>
  );
}

function SummaryCards({ stats, levelFilter, onSelectLevel }) {
  return (
    <ul aria-label="Summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {CARDS.map((card) => {
        const tone = TONES[card.tone];
        const active = card.filter === levelFilter;
        const className = `${cardBaseClasses} ${active ? tone.active : `${idleBorderClasses} ${tone.hover}`}`;
        const content = (
          <CardContent label={card.label} level={card.level} hint={card.hint} tone={tone} value={stats[card.key]} />
        );

        return (
          <li key={card.key} className="group">
            {card.to ? (
              <Link to={card.to} className={className}>
                {content}
              </Link>
            ) : (
              <button type="button" aria-pressed={active} onClick={() => onSelectLevel(card.filter)} className={className}>
                {content}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default SummaryCards;
