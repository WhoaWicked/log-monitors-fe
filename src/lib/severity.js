const SEVERITY_STYLES = {
  error: {
    badge: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
    banner:
      'border-red-500 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/60 dark:text-red-200',
  },
  warn: {
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    banner:
      'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-200',
  },
  info: {
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
    banner:
      'border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200',
  },
  debug: {
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    banner:
      'border-slate-400 bg-slate-50 text-slate-800 dark:border-slate-500 dark:bg-slate-800/60 dark:text-slate-200',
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

const FALLBACK = {
  badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  banner:
    'border-slate-400 bg-slate-50 text-slate-800 dark:border-slate-500 dark:bg-slate-800/60 dark:text-slate-200',
};

export function getSeverityStyles(level) {
  const key = ALIASES[String(level ?? '').trim().toLowerCase()];
  return key ? SEVERITY_STYLES[key] : FALLBACK;
}
