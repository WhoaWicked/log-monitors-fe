import { useEffect, useState } from 'react';
import { getLogStats } from '../api/logs';
import { toSeries } from '../lib/logStats';

const LOADING = { series: null, failed: false };

// `series` is null until the selected range has loaded. A failed refresh keeps
// the previous series, so the chart does not blank out.
// `range` must be a stable object, such as an entry of STATS_RANGES.
export function useLogStats(token, range, refreshKey, onAuthError) {
  const [state, setState] = useState(LOADING);
  const [stateRange, setStateRange] = useState(range);

  // Another range's data must not show under the new selection, so reset during render
  if (stateRange !== range) {
    setStateRange(range);
    setState(LOADING);
  }

  useEffect(() => {
    let cancelled = false;
    const loadStats = async () => {
      try {
        const result = await getLogStats(token, range.minutes);
        if (cancelled) return;
        setState({ series: toSeries(result.data, { ...range, now: Date.now() }), failed: false });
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
  }, [token, range, refreshKey, onAuthError]);

  return state;
}
