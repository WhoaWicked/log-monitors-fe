import { useEffect, useState } from 'react';
import { getLogStats } from '../api/logs';
import { toMinuteSeries } from '../lib/logStats';

// `series` is null until the first successful load. A failed refresh keeps the
// previous series, so the chart does not blank out.
export function useLogStats(token, minutes, refreshKey, onAuthError) {
  const [state, setState] = useState({ series: null, failed: false });

  useEffect(() => {
    let cancelled = false;
    const loadStats = async () => {
      try {
        const result = await getLogStats(token, minutes);
        if (cancelled) return;
        setState({ series: toMinuteSeries(result.data, { minutes, now: Date.now() }), failed: false });
      } catch (err) {
        if (cancelled) return;
        if (err.status === 401) {
          onAuthError?.();
        }
        setState((previous) => ({ ...previous, failed: true }));
      }
    };
    loadStats();
    return () => {
      cancelled = true;
    };
  }, [token, minutes, refreshKey, onAuthError]);

  return state;
}
