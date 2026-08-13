# Plan: Modern UI with Tailwind and Dark Mode

Branch: `claude/feature/modern-ui-dark-mode`
Spec: `_specs/modern-ui-dark-mode.md`

## Context

The log dashboard currently ships with unstyled template scaffolding — every real page (Login, Dashboard, Alert Rules) and `NavBar` renders plain HTML with no `className` usage at all. The only styling that exists is leftover Vite/React template CSS (`App.css`, template assets) that no real component references, plus a `prefers-color-scheme`-only dark theme in `index.css` with no manual toggle. The dashboard's live alert banner — the most operationally important UI element, since it's what surfaces WebSocket-driven threshold breaches — is a single hardcoded-red inline-style `<div>` with no severity distinction.

This pass modernizes the visual layer only: adopt Tailwind CSS, add a real light/dark/auto theme system with persistence, and make the alert banner prominent and severity-color-coded using the existing `level` field. No auth, routing, data-fetching, or WebSocket behavior changes. No test framework is being added (per spec, deferred separately).

## Approach

### 1. Install Tailwind v4 (Vite-native)

- Add devDependencies: `tailwindcss@^4`, `@tailwindcss/vite@^4`.
- `vite.config.js`: import `@tailwindcss/vite` and add it to `plugins` alongside `react()`.
- `src/index.css` (stays the single CSS entry, already imported by `src/main.jsx`): replace the current custom-property reset with:
  - `@import "tailwindcss";`
  - `@custom-variant dark (&:where(.dark, .dark *));` — enables class-based dark mode (see §2)
  - A small `@theme` block defining a `brand` color scale seeded from the existing `public/favicon.svg` purple (`#aa3bff` / `#c084fc`), so the new palette stays visually continuous with the existing logo. No `tailwind.config.js` needed — v4 config lives in CSS.
  - Keep `color-scheme: light dark;` so native form controls/scrollbars render correctly in both themes.
- Run `npm run build` right after this bare wiring, before touching any page, as an early smoke test that the plugin/Vite 8 combination works.

### 2. Dark mode: light / dark / auto with persistence, no FOUC

- New `src/hooks/useTheme.js`: tri-state `'light' | 'dark' | 'auto'`, persisted to `localStorage` under key `theme` (reads/writes wrapped in try/catch to degrade gracefully if storage is unavailable, per spec edge case). Exposes `{ theme, setTheme, resolvedTheme }` where `resolvedTheme` resolves `'auto'` via `matchMedia('(prefers-color-scheme: dark)')`. A `useEffect` toggles the `dark` class on `document.documentElement` when `resolvedTheme` changes, and — only while `theme === 'auto'` — attaches a `matchMedia` `change` listener (cleaned up on unmount/theme change) so the OS switching themes updates the app live.
- `index.html`: add a small inline `<script>` in `<head>`, before any stylesheet/module, that synchronously reads `localStorage.getItem('theme')` and sets `document.documentElement.classList.toggle('dark', ...)` using the same resolution logic as the hook, before React mounts or Tailwind paints — eliminates flash-of-wrong-theme. The hook's initial state calculation mirrors this so the first React render matches what's already on the DOM.

### 3. Theme toggle UI

- New `src/components/ThemeToggle.jsx`: a 3-way segmented control (Light / Dark / Auto), `role="radiogroup"` with `role="radio"` buttons, `aria-checked` reflecting current `theme`, accessible labels, visible focus rings.
- `useTheme()` is instantiated once in `App.jsx` (consistent with the existing no-Context, prop-drilling pattern already used for `token`) and passed to `ThemeToggle` as `theme`/`onChange`.
- Placement: rendered in `App.jsx`, as a sibling of `NavBar` inside a new flex header wrapper (`justify-between`), **not nested inside `NavBar`** — `NavBar` returns `null` when logged out, but the toggle must still work on the login page, so it needs to live outside that conditional.
- While touching `App.jsx`, fix the `./components/Navbar` → `./components/NavBar` import casing (latent case-sensitivity bug, currently only masked by Windows' case-insensitive filesystem; zero behavior change).

### 4. Severity-colored alert banner

- New `src/lib/severity.js`: pure function `getSeverityStyles(level)` that normalizes the free-text `level` string and maps known aliases to Tailwind class groups (light + `dark:` variants):
  - `error` / `critical` / `fatal` → red
  - `warn` / `warning` → amber
  - `info` / `information` → blue
  - `debug` / `trace` → slate/gray
  - anything unrecognized → neutral gray fallback (required since `level` is free-text/unenforced anywhere in the frontend)
  - Returns class strings (e.g. `{ badge, banner }`), not JSX, so both the banner and optional per-row log-level badges can share one source of truth.
- New `src/components/AlertBanner.jsx`: extracted from `DashboardPage`, takes the raw WS `alert` object (`{ service, level, count, threshold }`) as a prop, calls `getSeverityStyles(alert.level)`, renders a visually prominent banner (elevation/shadow, left accent border, severity color) with a subtle (non-jarring) entrance transition — important since rapid WS messages re-trigger this per the existing `useEffect` dependency.
- `DashboardPage.jsx`: replace the inline hardcoded-red `<div>` with `<AlertBanner alert={alert} />`. **Do not touch** the `useEffect(() => { fetchLogs() }, [token, alert])` dependency array or the `getLogs` call — that re-fetch-on-alert trigger must be preserved exactly.

### 5. Restyle remaining pages/components (visual only, no logic changes)

- `NavBar.jsx`: horizontal flex row, styled links with hover/active states, logout as a visually distinct secondary button. Keep `return null` when logged out and existing `Link`/`onClick` wiring untouched.
- `LoginPage.jsx`: centered card layout, labeled inputs with focus rings, full-width primary submit button. Keep `handleSubmit` and `window.alert()` error handling untouched (out of this spec's scope).
- `AlertRulesPage.jsx`: existing rules as a compact table/list (level shown via `getSeverityStyles` badge), create-rule form restyled as a card with responsive grid inputs. Keep all state/fetch/`window.alert()` logic untouched.
- `DashboardPage.jsx`: header row with total-count stat, log list restyled as a divided list/table with a severity badge per row (reusing `getSeverityStyles`), monospace message text.
- Shared visual patterns (documented once, applied consistently): card = white/slate-900 surface with border + subtle shadow; inputs = bordered, rounded, `focus:ring` accent; primary button = brand-colored with hover state.
- `index.css` / `App.jsx`: drop the old fixed `#root { width: 1126px }` shell in favor of a responsive `max-w-*` centered container applied at the layout level — better serves "usable across common desktop viewport sizes."

### 6. Scaffold cleanup

Delete confirmed-unused template leftovers: `src/App.css` (and its `import './App.css'` in `App.jsx`), `src/assets/hero.png`, `src/assets/react.svg`, `public/vite.svg`, `public/icons.svg`. Keep `public/favicon.svg` (referenced by `index.html`, and seeds the new brand color). Do a final grep for each filename before deleting to confirm no references were missed.

## Critical files

- `vite.config.js` — add Tailwind plugin
- `src/index.css` — Tailwind import, dark-mode custom variant, theme tokens
- `index.html` — no-FOUC boot script
- `src/App.jsx` — header layout (NavBar + ThemeToggle), `useTheme()` instantiation, import casing fix
- `src/hooks/useTheme.js` (new)
- `src/components/ThemeToggle.jsx` (new)
- `src/lib/severity.js` (new)
- `src/components/AlertBanner.jsx` (new, extracted from DashboardPage)
- `src/pages/DashboardPage.jsx`, `LoginPage.jsx`, `AlertRulesPage.jsx`, `src/components/NavBar.jsx` — restyle in place

## Verification

- `npm install`, then `npm run build` immediately after Tailwind wiring (before restyling pages) as an early sanity check, and again once all changes are in.
- `npm run lint` — must pass cleanly under the existing flat ESLint config (no new plugins needed; Tailwind is class-string-only).
- Manual, without backend (fully doable here): `npm run dev`, load `/login`, confirm styled form + working `ThemeToggle`; cycle Light → Dark → Auto, reload after each explicit choice to confirm persistence and no flash-of-wrong-theme; toggle OS/browser `prefers-color-scheme` in devtools while in Auto mode and confirm the app updates live; check `dist/` after build contains a real (non-empty) Tailwind-generated CSS bundle.
- Manual, requires the separate backend (`http://localhost:3000`, out of repo scope) — verified via code review only in this environment: authenticated dashboard log rendering, alert-rules list/create round-trip, and live `AlertBanner` rendering with real WS payloads. Recommend a temporary dev-only prop/state mock (reverted before commit) to visually eyeball `AlertBanner` and the log list across representative `level` values (`error`, `warning`, `info`, `debug`, an unrecognized value) without a live backend.
