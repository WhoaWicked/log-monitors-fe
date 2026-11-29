import { useEffect, useState } from 'react';
import { getLogs } from '../api/logs';
import { getAlertRules } from '../api/alertRules';

// Only `total` is needed, so ask for the smallest possible page
async function countLogs(token, level) {
  const result = await getLogs(token, { limit: 1, level });
  return result.total;
}

async function countActiveRules(token) {
  const result = await getAlertRules(token);
  return result.data.filter((rule) => rule.enabled).length;
}

// Each stat is undefined while loading, null if it could not be loaded,
// and a number otherwise. A failed refresh keeps the last known number.
export function useDashboardStats(token, refreshKey, onAuthError) {
  const [stats, setStats] = useState({});

  useEffect(() => {
    let cancelled = false;
    const loadStat = async (name, request) => {
      try {
        const value = await request;
        if (cancelled) return;
        setStats((previous) => ({ ...previous, [name]: value }));
      } catch (err) {
        if (cancelled) return;
        if (err.status === 401) {
          onAuthError?.();
        }
        setStats((previous) => ({ ...previous, [name]: previous[name] ?? null }));
      }
    };

    loadStat('total', countLogs(token));
    loadStat('errors', countLogs(token, 'error'));
    loadStat('warnings', countLogs(token, 'warn'));
    loadStat('activeRules', countActiveRules(token));

    return () => {
      cancelled = true;
    };
  }, [token, refreshKey, onAuthError]);

  return stats;
}
