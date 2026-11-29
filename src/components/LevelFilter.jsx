import { getSeverityStyles } from '../lib/severity';

// An empty value means "no level filter"
const LEVELS = ['', 'error', 'warn', 'info', 'debug'];

const allActiveClasses =
  'bg-brand-50 text-brand-700 ring-brand-600/25 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30';

const inactiveClasses =
  'text-zinc-600 ring-zinc-200 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:ring-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100';

function LevelFilter({ value, onChange }) {
  return (
    <div role="group" aria-label="Filter by level" className="flex flex-wrap gap-1.5">
      {LEVELS.map((level) => {
        const active = value === level;
        const severity = level ? getSeverityStyles(level) : null;
        const activeClasses = severity ? severity.badge : allActiveClasses;

        return (
          <button
            key={level || 'all'}
            type="button"
            aria-pressed={active}
            onClick={() => {
              if (!active) onChange(level);
            }}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium ring-1 transition-colors ring-inset focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
              active ? activeClasses : inactiveClasses
            }`}
          >
            {severity && <span aria-hidden="true" className={`size-1.5 rounded-full ${severity.dot}`} />}
            {level || 'All'}
          </button>
        );
      })}
    </div>
  );
}

export default LevelFilter;
