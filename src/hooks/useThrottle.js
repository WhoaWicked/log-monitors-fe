import { useEffect, useRef, useState } from 'react';

// Follows `value` at most once per interval. Unlike a debounce, it still
// updates while the value keeps changing.
export function useThrottle(value, intervalMs) {
  const [throttledValue, setThrottledValue] = useState(value);
  const lastUpdate = useRef(0);

  useEffect(() => {
    const waitMs = Math.max(0, lastUpdate.current + intervalMs - Date.now());
    const timerId = setTimeout(() => {
      lastUpdate.current = Date.now();
      setThrottledValue(value);
    }, waitMs);
    return () => clearTimeout(timerId);
  }, [value, intervalMs]);

  return throttledValue;
}
