import { useCallback, useRef, useState } from 'react';

// Tracks which rows just arrived, so only those get animated.
// A row is new when a refresh of the same query returns an id never seen before.
// The first result of a query (initial load, page or filter change) is only a
// baseline, so changing the view does not light up the whole list.
export function useNewRows() {
  const seenIds = useRef(new Set());
  const lastQuery = useRef(null);
  const [newRowIds, setNewRowIds] = useState(() => new Set());

  // Call with every successful result, in the same tick as storing the rows
  const trackRows = useCallback((rows, query) => {
    const isRefresh = lastQuery.current === query;
    const unseen = rows.map((row) => row.id).filter((id) => !seenIds.current.has(id));
    unseen.forEach((id) => seenIds.current.add(id));
    lastQuery.current = query;

    // Keep rows that are still animating, so a quick refetch does not cut them off
    setNewRowIds((previous) => (isRefresh ? new Set([...previous, ...unseen]) : new Set()));
  }, []);

  // Call when a row's animation ends, so it cannot replay later
  const clearNewRow = useCallback((id) => {
    setNewRowIds((previous) => {
      const next = new Set(previous);
      next.delete(id);
      return next;
    });
  }, []);

  return { newRowIds, trackRows, clearNewRow };
}
