# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the production build
- `npm run lint` — run ESLint over the project

There is no test runner configured yet. `_specs/template.md` instructs new features to have tests added under a `./tests` folder, but that folder does not exist yet — create it if you add the first tests.

## Architecture

This is the frontend only (React 19 + Vite, JSX, no TypeScript) for a log dashboard. It expects a separate backend REST/WebSocket API running at `http://localhost:3000` — that backend is not part of this repo.

**Auth flow**: `App.jsx` holds the auth token in state, initialized from and synced to `localStorage` (key `token`). The token is passed down as a prop to every page, not through context. `ProtectedRoute` in `App.jsx` redirects to `/login` when there is no token.

**Routing**: `react-router-dom` v7 with three routes — `/login`, `/dashboard`, `/alert-rules` — declared directly in `App.jsx`. Any unmatched path redirects to `/dashboard` or `/login` depending on auth state.

**API layer** (`src/api/*.js`): thin `fetch` wrappers, one file per resource (`auth.js`, `logs.js`, `alertRules.js`). Each function takes the token explicitly and sets `Authorization: Bearer <token>`. Base URL `http://localhost:3000` is hardcoded per-call rather than centralized — follow this pattern when adding new endpoints rather than introducing a shared client, unless asked to refactor it.

**Real-time updates**: `src/hooks/useWebSocket.js` opens a `ws://localhost:3000/ws?token=<token>` connection and exposes the last received message. `DashboardPage` uses this both to display a live alert banner and as a dependency to re-fetch logs via the REST API whenever a new WebSocket message arrives (see the `useEffect` dependency on `alert` in `DashboardPage.jsx`).

**Pages** (`src/pages/*.jsx`): each page owns its own local state and data fetching via `useEffect`; there is no shared state management library.

## Working conventions

- Spec-driven feature workflow: `_specs/template.md` is the template for new feature specs, expecting a `claude/feature/<feature-name>` branch name and, optionally, a Figma component reference.
- A custom `/commit-message` command (`.claude/commands/commit-message.md`) generates commit messages from staged diffs using specific emoji-prefixed conventional-commit types (✨ feat, 🐛 fix, 🔨 refactor, 📝 docs, 🎨 style, ✅ test, ⚡ perf). Do not invent other emoji/types when using it.
