# Plan: Token Expiry Redirect

Branch: `claude/feature/token-expiry-redirect`
Spec: `_specs/token-expiry-redirect.md`

## Context

When a stored auth token expires or is revoked, the app currently has no way to detect it. Every `src/api/*.js` helper throws a plain `Error` on a non-OK response, but nothing distinguishes a 401 (Unauthorized) from any other failure, and no page ever clears the token in response. So `App.jsx`'s `token` state stays populated in `localStorage`, `ProtectedRoute` keeps treating the user as logged in, and the user lands on `/dashboard` or `/alert-rules` with silently empty data instead of being sent to `/login`. This plan wires a 401 (REST) / close-code-1008 (WebSocket) auth-failure signal through to a single "clear token and redirect" path, matching this codebase's existing pattern of no shared client / no context — token and callbacks are passed as props, same as `handleLogout` today.

Per spec (`_specs/token-expiry-redirect.md`) open questions: show a "session expired" message on the login page after an auto-redirect, and treat WebSocket auth failure (close code `1008`) the same as a REST 401.

## Approach

### 1. API layer — surface the HTTP status on thrown errors
Files: `src/api/logs.js`, `src/api/alertRules.js` (both `getAlertRules` and `createAlertRule`)

In each `if (!response.ok) { throw new Error(...) }` block, attach the status code before throwing:
```
const error = new Error(data.error || '...')
error.status = response.status
throw error
```
`src/api/auth.js`'s `login` is untouched — a failed login isn't a "session expired" case.

### 2. `App.jsx` — central auth-error handler + session-expired flag
- Add `sessionExpired` state (`useState(false)`).
- Add `handleAuthError = () => { localStorage.removeItem('token'); setToken(null); setSessionExpired(true); }` — same token-clearing as `handleLogout`, plus setting the flag.
- `handleLoginSuccess` resets `setSessionExpired(false)` (so the message doesn't linger after a fresh login).
- Manual `handleLogout` (existing NavBar logout button) does **not** set `sessionExpired` — only auto-detected auth failures do.
- Pass `onAuthError={handleAuthError}` down to `DashboardPage` and `AlertRulesPage`.
- Pass `sessionExpired` down to `LoginPage` on the `/login` route.

### 3. `DashboardPage.jsx` — catch 401 from `getLogs`
Wrap the `fetchLogs` body in the existing `useEffect` in try/catch:
- On success, behave as today.
- On error with `err.status === 401`, call `onAuthError()` and stop (don't touch `logs`/`total` state — component is about to unmount via redirect).
- On any other error, leave existing behavior as-is (currently unhandled — out of scope to add new UI for non-auth errors here, per spec's "must continue to be handled/displayed as they are today").

### 4. `AlertRulesPage.jsx` — catch 401 from both fetch paths
- In the `fetchAlertRules` `useEffect`: wrap in try/catch, on `err.status === 401` call `onAuthError()`.
- In `handleSubmit`'s existing catch block: check `err.status === 401` first → call `onAuthError()` and return; otherwise keep the existing `alert(err.message)` fallback.

### 5. `useWebSocket.js` — treat close code 1008 as auth failure
- Accept a new `onAuthError` param: `useWebSocket(token, onAuthError)`.
- In `ws.onclose`, if `event.code === 1008`, call `onAuthError()`. Leave `ws.onerror` logging as-is (generic connection errors stay non-fatal).
- `DashboardPage` passes its `onAuthError` prop through: `useWebSocket(token, onAuthError)`.

### 6. `LoginPage.jsx` — session-expired banner
- Accept a `sessionExpired` prop.
- When true, render a small banner/message above the form (e.g. "Your session has expired. Please log in again."), styled consistently with existing dark/light utility classes used elsewhere on the page.

## Files to modify
- `src/api/logs.js`
- `src/api/alertRules.js`
- `src/App.jsx`
- `src/pages/DashboardPage.jsx`
- `src/pages/AlertRulesPage.jsx`
- `src/pages/LoginPage.jsx`
- `src/hooks/useWebSocket.js`

## Testing
- Add `tests/` folder (doesn't exist yet, per `CLAUDE.md`) with unit tests covering:
  - `getLogs`/`getAlertRules`/`createAlertRule` attach `status` to the thrown error on a non-OK mocked `fetch` response.
  - A 401 response triggers the auth-error path (token cleared) without touching a non-auth error path.
- Manual verification (dev server, `npm run dev`):
  1. Log in normally, confirm dashboard loads.
  2. Manually corrupt/expire the token in `localStorage` (e.g. `localStorage.setItem('token', 'bad')`) and reload `/dashboard` — confirm redirect to `/login` with the session-expired message, and that `localStorage.getItem('token')` is now `null`.
  3. Repeat on `/alert-rules`, including submitting the create-rule form with a bad token.
  4. Confirm a normal logout (NavBar button) still redirects to `/login` **without** the session-expired message.
  5. If feasible, simulate a WS close with code 1008 (or confirm via code review that the handler is wired correctly, since the real backend isn't in this repo).
