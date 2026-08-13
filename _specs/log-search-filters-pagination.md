# Spec for Log Search Filters With Debounce And Pagination

branch: claude/feature/log-search-filters-pagination
figma_component (if used): N/A

## Summary
- The dashboard currently displays a single, unfiltered page of logs with no way for a user to narrow results by service or level, and no way to browse beyond the first page.
- This feature adds text/selection inputs so users can search logs by `service` and filter by `level`, with a short delay after typing before new data is fetched (to avoid firing a request on every keystroke), plus pagination controls so users can move through the full result set.

## Functional Requirements
- Add a search input for filtering logs by `service` on the dashboard.
- Add a control for filtering logs by `level` (e.g. info, warning, error, etc.) on the dashboard.
- After a user types in the service search field, wait for a short pause in typing (debounce) before triggering a new fetch of logs — do not fetch on every keystroke.
- Changing the level filter should also trigger a new fetch of logs.
- Changing either filter should reset the current view back to the first page of results.
- Add pagination controls (e.g. next/previous, or page numbers) so the user can navigate through pages of log results.
- The currently selected page, service filter, and level filter should all be reflected in the data fetched from the backend.
- The total number of matching logs (or total pages) should remain visible/derivable to the user so they understand how much data exists beyond the current page.
- Real-time log updates (via the existing WebSocket alert flow) should continue to work alongside filtering and pagination, respecting whatever filters/page are currently active.

## Figma Design Reference (only if referenced)
- Not applicable — no Figma component provided for this feature.

## Possible Edge Cases
- User types a service search term, then quickly clears it before the debounce delay fires — no stale/unwanted fetch should occur for the cleared term.
- User types quickly and changes the search term multiple times within the debounce window — only the final value should trigger a fetch.
- Search term or level filter matches no logs — the empty state should be handled gracefully (e.g. no logs shown, total reflects zero).
- User is on a later page (e.g. page 3) and then applies or changes a filter that reduces the total number of pages below the current page number.
- User navigates to the last page — "next" should be disabled or unavailable when there are no more results.
- User is on the first page — "previous" should be disabled or unavailable.
- A WebSocket alert triggers a refetch while the user has an active search term, level filter, or is on a non-first page — the refetch should respect the current filters and page rather than resetting them.
- Rapid successive filter changes combined with in-flight requests — ensure the UI ends up showing results for the latest filter/page state, not an out-of-date response that resolves late.
- Service search term with leading/trailing whitespace or special characters.

## Acceptance Criteria
- A user can type into a service search field and, after pausing typing briefly, see the log list update to reflect matching results without needing to manually submit the search.
- A user can select/change a level filter and see the log list update to reflect only logs matching that level.
- Applying a new service or level filter returns the user to page 1 of results.
- A user can move forward and backward through pages of log results using visible pagination controls.
- Pagination controls accurately reflect whether there are more pages available in either direction.
- The active service filter, level filter, and page are all sent together when fetching logs, so results reflect all three simultaneously.
- No fetch is triggered on every individual keystroke in the service search field — only after the typing pause.

## Open Questions
- What is the desired debounce delay (in milliseconds) after the user stops typing before fetching?
  → 300ms
- What are the valid/available values for the `level` filter, and should it be a dropdown/select, multi-select, or free text?
  → error / warning / info / debug (ตรงกับที่ severity.js normalize ไว้แล้ว) ใช้ dropdown/select เดี่ยว ไม่ใช่ free text หรือ multi-select
- Should the service filter be an exact match, partial/substring match, or fuzzy search?
  → Exact match — ตรงกับ backend query ปัจจุบัน (`WHERE service = $1`), ไม่แก้ backend เพิ่ม
- What page size (number of logs per page) should be used, and should it be user-configurable?
  → 20 คงที่ ไม่ต้องให้ user ปรับเอง
- What pagination UI pattern is preferred — numbered pages, simple next/previous, or infinite scroll?
  → Simple next/previous
- Should filters (service, level, page) be reflected in the URL (e.g. query params) so a view is shareable/bookmarkable, or kept only in local component state?
  → เก็บใน local component state พอ ไม่ต้อง sync กับ URL
