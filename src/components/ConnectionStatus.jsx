import { useState } from 'react';

const STATES = {
  connecting: {
    label: 'Connecting…',
    hint: 'Connecting to live updates',
    dot: 'bg-zinc-400',
    text: 'text-zinc-500 dark:text-zinc-400',
  },
  open: {
    label: 'Live',
    hint: 'Receiving live updates',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-400',
  },
  closed: {
    label: 'Offline',
    hint: 'Live updates are disconnected. Reload the page to reconnect.',
    dot: 'bg-red-400',
    text: 'text-zinc-500 dark:text-zinc-400',
  },
};

// Only the dot shows on narrow screens, where the header has no room for the label
function ConnectionStatus({ status, message }) {
  const { label, hint, dot, text } = STATES[status];
  const [flash, setFlash] = useState({ message, id: 0, active: false });

  // A new message starts one flash. Messages arriving while it runs do not
  // restart it, so a burst of alerts cannot turn into a strobe.
  // The update is functional because the previous flash may be ending in this same
  // render; the next one then needs a new id (a new element) to animate at all.
  if (message !== flash.message) {
    setFlash((current) => ({ message, id: current.active ? current.id : current.id + 1, active: true }));
  }

  return (
    <span
      role="status"
      title={hint}
      className={`relative isolate inline-flex items-center gap-2 rounded-full text-xs font-medium transition-colors duration-300 md:border md:border-zinc-200 md:bg-white md:px-3 md:py-1 md:dark:border-zinc-800 md:dark:bg-zinc-900 ${text}`}
    >
      {/* Behind the content; a fade only, so it also shows with reduced motion */}
      {flash.active && (
        <span
          key={flash.id}
          aria-hidden="true"
          data-testid="message-flash"
          onAnimationEnd={() => setFlash((current) => ({ ...current, active: false }))}
          className="animate-live-flash pointer-events-none absolute -inset-1.5 -z-10 rounded-full bg-emerald-400/30 opacity-0 ring-2 ring-emerald-400 md:inset-0"
        />
      )}
      <span aria-hidden="true" className="relative flex size-2">
        {/* Deliberately runs with reduced motion too: the tiny ring is the "live" signal */}
        {status === 'open' && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
        )}
        <span className={`relative inline-flex size-2 rounded-full transition-colors duration-300 ${dot}`} />
      </span>
      <span className="sr-only md:not-sr-only">{label}</span>
    </span>
  );
}

export default ConnectionStatus;
