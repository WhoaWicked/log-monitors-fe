# Spec for Modern UI with Tailwind and Dark Mode

branch: claude/feature/modern-ui-dark-mode
figma_component (if used): N/A

## Summary
- Refresh the visual design of the log dashboard to feel modern and polished, adopting a Tailwind-based styling system.
- Introduce a dark mode theme as a first-class visual option across all pages.
- Give the live alert banner a visually prominent treatment so critical alerts are immediately noticeable to users monitoring logs.

## Functional Requirements
- All existing pages (Login, Dashboard, Alert Rules) and shared components (NavBar) are restyled using Tailwind CSS utility classes, replacing or supplementing the current CSS.
- A dark mode theme is available and visually consistent across every page and component, including form inputs, tables, buttons, and navigation.
- Users can switch between light and dark mode, and their preference is remembered across sessions.
- The default theme respects the user's system/OS color scheme preference when no explicit choice has been made.
- The live alert banner on the Dashboard page is restyled to stand out clearly from the rest of the UI (e.g. through color, elevation, animation, or placement) so new alerts are hard to miss.
- The alert banner's prominent styling is legible and effective in both light and dark mode.
- General UI elements (typography, spacing, color palette, buttons, form controls, tables/log lists) are made visually consistent and modernized as part of this pass.
- Existing functionality (auth flow, routing, log fetching, alert rule management, WebSocket-driven updates) continues to work unchanged; this is a visual/styling update only.

## Figma Design Reference (only if referenced)
- Not used for this feature.

## Possible Edge Cases
- Long or multiple simultaneous alert messages in the banner should remain readable and not break the layout.
- Theme preference persistence should degrade gracefully if local storage is unavailable.
- Dark mode contrast must remain readable for status/severity indicators (e.g. error, warning, info log levels).
- Rapid WebSocket-driven alert updates should not cause the banner to flicker or feel visually jarring.
- Existing users with no saved theme preference should get a sensible default without a jarring flash of unstyled or wrong-themed content on load.
- UI must remain usable and legible across common desktop viewport sizes; no layout should break at typical dashboard screen widths.

## Acceptance Criteria
- The dashboard, login, and alert rules pages all reflect the new modernized visual style.
- A working dark mode toggle exists and is accessible from the main navigation.
- Theme choice persists across page reloads and sessions.
- The alert banner is visually distinct and immediately noticeable when a new alert arrives, in both light and dark mode.
- No existing functionality (auth, routing, log/alert data fetching, WebSocket updates) regresses as a result of the styling changes.
- The app builds and lints cleanly with the new styling system in place.

## Open Questions
- Should the dark/light toggle be a manual switch only, or also support an "auto/system" option in addition to explicit light/dark choices? Theme toggle รองรับ 3 ตัวเลือก: light / dark / auto (ตาม system preference)
- Are there existing brand colors or a style guide the modernized look should follow, or is full creative discretion expected? ไม่มี brand color หรือ style guide เดิม ให้ตัดสินใจเรื่องสี/ดีไซน์เองได้เต็มที่
- Should the alert banner support different visual severities (e.g. distinct styling for critical vs. informational alerts), or is a single prominent style sufficient for now? Alert banner ให้แยกสีตาม severity (error/warning/info) โดยใช้ field "level" ที่มีอยู่แล้วจาก backend

## Testing Guidelines
Skip — this is a styling-only pass and the project has no test framework installed yet (defer to a separate task).

## Technical Notes
- Stack: React + Vite (JavaScript, not TypeScript), not Next.js — no app router, no .tsx files
- Tailwind CSS not yet installed — must be added as part of this work