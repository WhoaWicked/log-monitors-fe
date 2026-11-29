import { focusRing } from '../lib/ui';

// Segmented control for choosing the chart's time range
function RangeSelector({ ranges, value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Time range"
      className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      {ranges.map((range) => {
        const active = value === range;
        return (
          <button
            key={range.key}
            type="button"
            aria-pressed={active}
            aria-label={`Last ${range.period}`}
            onClick={() => onChange(range)}
            className={`h-7 rounded-md px-2.5 text-xs font-medium tabular-nums transition-colors ${focusRing} ${
              active
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-700 dark:text-white'
                : 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
            }`}
          >
            {range.key}
          </button>
        );
      })}
    </div>
  );
}

export default RangeSelector;
