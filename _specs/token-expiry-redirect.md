# Spec for token-expiry-redirect

branch: claude/feature/token-expiry-redirect
figma_component (if used): N/A

## Summary
- When the stored auth token expires (or is otherwise rejected by the backend), the app currently keeps the stale token in `localStorage`/state, so `ProtectedRoute` still treats the user as authenticated.
- On reload, the user lands on a protected page (`/dashboard` or `/alert-rules`) instead of `/login`, and the page silently fails to show data because every API call is being rejected with an authentication error.
- This feature detects an authentication failure (HTTP 401, or any other backend signal that the token is no longer valid) on any API call, clears the stored token, and redirects the user to `/login`.

## Functional Requirements
- Detect an authentication failure returned by the backend (401 Unauthorized) on any REST API call made from `src/api/*.js` (`logs.js`, `alertRules.js`, and any future resource files), and from the WebSocket connection in `src/hooks/useWebSocket.js` if it rejects the token.
- On detecting an authentication failure, clear the token from both `localStorage` and React state (the same effect as the existing logout flow in `App.jsx`).
- After the token is cleared, the user must be redirected to `/login` (this should fall out naturally from `ProtectedRoute` re-rendering once `token` becomes `null`).
- This detection/redirect behavior must apply consistently across all pages that call the API (`DashboardPage`, `AlertRulesPage`), not just one.
- Non-auth errors (e.g. 400, 500, network failures) must continue to be handled/displayed as they are today (e.g. via `alert(err.message)` in `AlertRulesPage`) and must NOT trigger a logout/redirect.
- On initial page load with an already-expired token, the very first API call's failure must trigger the same clear-and-redirect behavior (no separate "check token on mount" logic should be required beyond the normal fetch flow).

## Figma Design Reference (only if referenced)
- N/A

## Possible Edge Cases
- Token expires while the user is actively viewing the dashboard (mid-session), not just on initial load — the WebSocket-triggered refetch in `DashboardPage` should also trigger the redirect.
- Multiple API calls fail with 401 in quick succession (e.g. `AlertRulesPage` fetching rules and the WebSocket-driven refetch in `DashboardPage`) — the user should not see duplicate/broken states, and the app should end up cleanly on `/login`.
- Backend is unreachable (network error, no response) vs. backend explicitly returns 401 — these must be distinguished so a network blip doesn't log the user out.
- User is on `/alert-rules` and submits the create-rule form (`handleSubmit`) right as the token expires — the existing `alert(err.message)` error path should not mask an auth failure that should instead redirect.
- Token becomes invalid (revoked) mid-session even before its expiry timestamp — the app should not attempt to infer expiry client-side; it should rely solely on the backend's 401 response.

## Acceptance Criteria
- Given a token in `localStorage` that the backend rejects with 401, when the app loads `/dashboard` or `/alert-rules`, then the user is redirected to `/login` and the stale token is removed from `localStorage`.
- Given a valid session on `/dashboard`, when the token expires mid-session and a subsequent log fetch (including a WebSocket-triggered refetch) returns 401, then the user is redirected to `/login`.
- Given a valid session on `/alert-rules`, when submitting the create-rule form fails with 401, then the user is redirected to `/login` instead of seeing a generic error alert.
- Given an API call that fails for a non-auth reason (e.g. 500 or network error), when the failure occurs, then the token is preserved and the user is NOT redirected to `/login`.
- After being redirected to `/login` due to an expired token, the user can log in again and reach `/dashboard` with data loading normally.

## Open Questions
- Should the user see any messaging (e.g. "Your session expired, please log in again") on the login page after being auto-redirected, or should the redirect be silent? แสดงข้อความบอกผู้ใช้ด้วยว่า session หมดอายุแล้ว
- Should the WebSocket connection's own auth failure (if the backend closes it for an invalid token) also trigger the same clear-and-redirect behavior, or is that out of scope for this feature? Yes

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- API helper functions (`getLogs`, `getAlertRules`, `createAlertRule`) surface enough information (e.g. a status code) on a 401 response for calling code to distinguish it from other errors.
- A page-level test simulating a 401 response from an API call results in the token being cleared (e.g. removed from `localStorage`) and no data being rendered.
- A page-level test simulating a non-401 error (e.g. 500) confirms the token is NOT cleared and the existing error-handling behavior (e.g. alert) still occurs.
