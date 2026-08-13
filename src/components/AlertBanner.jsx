import { getSeverityStyles } from '../lib/severity';

function AlertBanner({ alert }) {
  if (!alert) return null;

  const { banner } = getSeverityStyles(alert.level);

  return (
    <div
      role="alert"
      className={`animate-banner-in mb-6 flex items-center gap-3 rounded-lg border-l-4 px-4 py-3 shadow-md ${banner}`}
    >
      <span aria-hidden="true" className="text-xl">
        🚨
      </span>
      <p className="text-sm font-medium">
        <span className="font-semibold">{alert.service}</span> — {alert.level} (count:{' '}
        {alert.count}/{alert.threshold})
      </p>
    </div>
  );
}

export default AlertBanner;
