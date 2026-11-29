import { useEffect, useRef, useState } from 'react';
import { createLog } from '../api/logs';
import Spinner from './Spinner';
import {
  DEMO_LEVELS,
  DEMO_SERVICES,
  MAX_TEST_LOGS,
  RANDOM_MIX_SIZES,
  buildRandomMix,
  buildTestLogs,
} from '../lib/demoLogs';
import { focusRing, inputClasses } from '../lib/ui';

// The backend answers 202 before its workers have saved a log, so wait before reading it back
const INGEST_DELAY_MS = 500;
const COUNTS = Array.from({ length: MAX_TEST_LOGS }, (_, index) => index + 1);
const fieldLabelClasses = 'block space-y-1 text-xs font-medium text-zinc-500 dark:text-zinc-400';
const selectClasses = `${inputClasses} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50`;
// As tall as the selects. `enabled:` keeps hover and press effects off while sending.
const buttonClasses = `inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors duration-150 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;
const primaryButtonClasses = `${buttonClasses} border-brand-600 bg-brand-600 text-white enabled:hover:border-brand-700 enabled:hover:bg-brand-700`;
const secondaryButtonClasses = `${buttonClasses} border-brand-600 bg-white text-brand-600 enabled:hover:bg-brand-50 dark:border-brand-400 dark:bg-zinc-950 dark:text-brand-300 dark:enabled:hover:bg-brand-500/15`;

const countLogs = (count) => `${count} ${count === 1 ? 'log' : 'logs'}`;

function Field({ label, value, options, onChange, disabled, className }) {
  return (
    <label className={`${fieldLabelClasses} ${className}`}>
      <span className="block">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} className={selectClasses}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

// Developer helper for filling the dashboard with test data
function DemoTools({ token, onAuthError, onSent }) {
  const [service, setService] = useState('payment-service');
  const [level, setLevel] = useState('error');
  const [count, setCount] = useState(5);
  const [randomCount, setRandomCount] = useState(RANDOM_MIX_SIZES[0]);
  // null while idle, otherwise which button is sending and how far it has got
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState('');
  const isSending = progress !== null;

  const isMounted = useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Asks the page to show what was just saved
  const reportSent = () => {
    setTimeout(() => {
      if (isMounted.current) onSent?.();
    }, INGEST_DELAY_MS);
  };

  const send = async (source, logs) => {
    setResult('');
    let sent = 0;
    try {
      // One request at a time, so the backend is never hit with all of them at once
      for (const log of logs) {
        setProgress({ source, current: sent + 1, total: logs.length });
        await createLog(token, log);
        // Leaving the page or logging out stops the remaining requests
        if (!isMounted.current) return;
        sent += 1;
      }
    } catch (err) {
      if (!isMounted.current) return;
      setProgress(null);
      if (err.status === 401) {
        onAuthError?.();
        return;
      }
      setResult(`Sent ${sent} of ${countLogs(logs.length)}. Failed: ${err.message}`);
      // The logs sent before the failure are saved too
      if (sent > 0) reportSent();
      return;
    }
    setProgress(null);
    setResult(`Sent ${countLogs(sent)}`);
    reportSent();
  };

  const buttonContent = (source, label) =>
    progress?.source === source ? (
      <>
        <Spinner className="size-3.5" />
        Sending…
      </>
    ) : (
      label
    );

  return (
    <details className="group rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700">
      <summary
        className={`flex cursor-pointer list-none items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 [&::-webkit-details-marker]:hidden ${focusRing}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 transition-transform group-open:rotate-90"
        >
          <path d="m9 6 6 6-6 6" />
        </svg>
        Demo tools
        <span className="rounded border border-dashed border-zinc-300 px-1.5 text-xs font-medium text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          Dev only
        </span>
      </summary>

      <div className="space-y-3 border-t border-dashed border-zinc-300 px-4 py-3 dark:border-zinc-700">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
          <p className="text-zinc-500 dark:text-zinc-400">
            Writes test logs to the connected backend, then refreshes the dashboard.
          </p>
          {/* Up here, where long messages cannot push the controls onto another line */}
          <p role="status" className="font-medium text-zinc-700 tabular-nums dark:text-zinc-200">
            {isSending ? `Sending ${progress.current} of ${progress.total}…` : result}
          </p>
        </div>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div role="group" aria-label="Custom test logs" className="flex flex-wrap items-end gap-3">
            <Field
              label="Service"
              value={service}
              options={DEMO_SERVICES}
              onChange={setService}
              disabled={isSending}
              className="w-full sm:w-44"
            />
            <Field label="Level" value={level} options={DEMO_LEVELS} onChange={setLevel} disabled={isSending} className="w-28" />
            <Field
              label="Count"
              value={count}
              options={COUNTS}
              onChange={(value) => setCount(Number(value))}
              disabled={isSending}
              className="w-20"
            />
            <button
              type="button"
              onClick={() => send('test', buildTestLogs({ service, level, count }))}
              disabled={isSending}
              className={primaryButtonClasses}
            >
              {buttonContent('test', 'Send test logs')}
            </button>
          </div>
          {/* Set apart by a divider because these ignore the choices on the other side */}
          <div
            role="group"
            aria-label="Random mix"
            className="flex flex-wrap items-end gap-3 border-t border-zinc-200 pt-3 lg:self-stretch lg:border-t-0 lg:border-l lg:pt-0 lg:pl-3 dark:border-zinc-700"
          >
            <Field
              label="Random count"
              value={randomCount}
              options={RANDOM_MIX_SIZES}
              onChange={(value) => setRandomCount(Number(value))}
              disabled={isSending}
              className="w-28"
            />
            <button
              type="button"
              onClick={() => send('mix', buildRandomMix({ count: randomCount }))}
              disabled={isSending}
              className={secondaryButtonClasses}
            >
              {buttonContent('mix', `Random mix`)}
            </button>
          </div>
        </div>
      </div>
    </details>
  );
}

export default DemoTools;
