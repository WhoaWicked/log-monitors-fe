import { useEffect, useState } from 'react';

// The current time, refreshed on an interval so relative times stay accurate
export function useNow(intervalMs) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timerId = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timerId);
  }, [intervalMs]);

  return now;
}
