import { getSeverityStyles } from '../lib/severity';

function AlertBanner({ alert }) {
  if (!alert) return null;

  const { banner, dot } = getSeverityStyles(alert.level);

  return (
    <div
      role="alert"
      className={`animate-banner-in relative flex items-center gap-3 rounded-lg border border-l-4 px-4 py-3 shadow-sm motion-reduce:animate-none ${banner}`}
    >
      {/* Flashes when the banner first appears; later alerts update the text without replaying it */}
      <span
        aria-hidden="true"
        className={`animate-banner-flash pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 motion-reduce:hidden ${dot}`}
      />
      <span aria-hidden="true" className="relative flex size-2.5 shrink-0">
        <span
          className={`absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden ${dot}`}
        />
        <span className={`relative inline-flex size-2.5 rounded-full ${dot}`} />
      </span>
      <p className="relative min-w-0 text-sm font-medium wrap-break-word">
        <span className="font-semibold">{alert.service}</span> — {alert.level} (count:{' '}
        <span className="tabular-nums">
          {alert.count}/{alert.threshold}
        </span>
        )
      </p>
    </div>
  );
}

export default AlertBanner;
