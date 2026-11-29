const STATES = {
  connecting: {
    label: 'Connecting…',
    hint: 'Connecting to live updates',
    dot: 'bg-zinc-400',
  },
  open: {
    label: 'Live',
    hint: 'Receiving live updates',
    dot: 'bg-emerald-500',
  },
  closed: {
    label: 'Offline',
    hint: 'Live updates are disconnected. Reload the page to reconnect.',
    dot: 'bg-zinc-400 dark:bg-zinc-600',
  },
};

// Only the dot shows on narrow screens, where the header has no room for the label
function ConnectionStatus({ status }) {
  const { label, hint, dot } = STATES[status];

  return (
    <span
      role="status"
      title={hint}
      className="inline-flex items-center gap-2 rounded-full text-xs font-medium text-zinc-700 md:border md:border-zinc-200 md:bg-white md:px-3 md:py-1 dark:text-zinc-300 md:dark:border-zinc-800 md:dark:bg-zinc-900"
    >
      <span aria-hidden="true" className="relative flex size-2">
        {status === 'open' && (
          <span className="animate-live-pulse absolute inline-flex size-full rounded-full bg-emerald-500 motion-reduce:hidden" />
        )}
        <span className={`relative inline-flex size-2 rounded-full ${dot}`} />
      </span>
      <span className="sr-only md:not-sr-only">{label}</span>
    </span>
  );
}

export default ConnectionStatus;
