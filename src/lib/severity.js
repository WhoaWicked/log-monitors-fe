const SEVERITY_STYLES = {
  error: {
    badge: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/30',
    tag: 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400',
    dot: 'bg-red-500',
    fill: 'fill-red-500',
    banner:
      'border-red-200 border-l-red-500 bg-red-50 text-red-900 dark:border-red-500/30 dark:border-l-red-500 dark:bg-red-500/10 dark:text-red-200',
  },
  warn: {
    badge: 'bg-amber-50 text-amber-800 ring-amber-600/25 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30',
    tag: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400',
    dot: 'bg-amber-500',
    fill: 'fill-amber-500',
    banner:
      'border-amber-200 border-l-amber-500 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:border-l-amber-500 dark:bg-amber-500/10 dark:text-amber-200',
  },
  info: {
    badge: 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/30',
    tag: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400',
    dot: 'bg-blue-500',
    fill: 'fill-blue-500',
    banner:
      'border-blue-200 border-l-blue-500 bg-blue-50 text-blue-900 dark:border-blue-500/30 dark:border-l-blue-500 dark:bg-blue-500/10 dark:text-blue-200',
  },
  debug: {
    badge: 'bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-500/10 dark:text-zinc-400 dark:ring-zinc-500/30',
    tag: 'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-500/30 dark:bg-zinc-500/10 dark:text-zinc-400',
    dot: 'bg-zinc-400',
    fill: 'fill-zinc-400',
    banner:
      'border-zinc-200 border-l-zinc-400 bg-zinc-100 text-zinc-800 dark:border-zinc-700 dark:border-l-zinc-500 dark:bg-zinc-800/60 dark:text-zinc-200',
  },
};

const ALIASES = {
  error: 'error',
  critical: 'error',
  fatal: 'error',
  warn: 'warn',
  warning: 'warn',
  info: 'info',
  information: 'info',
  debug: 'debug',
  trace: 'debug',
};

// The known levels, most severe first
export const LEVELS = Object.keys(SEVERITY_STYLES);

// Maps free-text levels and aliases onto LEVELS; unrecognized ones count as debug
export function getLevelKey(level) {
  return ALIASES[String(level ?? '').trim().toLowerCase()] ?? 'debug';
}

export function getSeverityStyles(level) {
  return SEVERITY_STYLES[getLevelKey(level)];
}
