---
kind: frontend_style
name: CSS Variables + Per-Component Stylesheet Style System
category: frontend_style
scope:
    - '**'
source_files:
    - src/index.css
    - src/App.css
    - src/styles/Background.css
    - src/styles/AboutStaff.css
    - src/styles/Assistant.css
    - src/styles/LoadingModal.css
---

## Approach

The frontend is a Vite + React application that styles itself with plain CSS files (no SCSS, no Tailwind, no CSS-in-JS library). Styling follows a small, flat design-system built on CSS custom properties and per-component stylesheet modules.

## Key Files

- `src/index.css` — global entry point: imports Google Font `Nunito`, declares all CSS variables in `:root`, applies a global reset (`box-sizing: border-box`), and sets base element styles for `body`, headings, `p`, `a`, `button`, `input`, `textarea`, lists, and `img`.
- `src/App.css` — shared layout primitives used across views: `.content`, `.card`, `.header-bar`, `.section-title`, `.tag`.
- `src/styles/Background.css` — fixed full-screen background container with animated falling musical-note keyframes.
- `src/styles/Assistant.css` — chat UI for the assistant view (message bubbles, markdown rendering, sticky input area).
- `src/styles/AboutStaff.css` — responsive staff card grid using `clamp()` spacing and a mobile `@media` breakpoint at 768px.
- `src/styles/LoadingModal.css` — full-screen overlay modal toggled via a `.visible` modifier class.

## Architecture and Conventions

**Design tokens live in one place.** All colors, fonts, borders, and shadows are declared as CSS custom properties under `:root` in `src/index.css`:

- Palette: `--green-primary` (#25d366), `--green-secondary` (#128c7e), `--green-light` (#dcf8c6), `--green-dark` (#075e54)
- Neutrals: `--white`, `--background` (#f8fef9), `--text-dark` (#033), `--text-light`
- Borders/shadows: `--border-color` (#d9f3e2), `--shadow-soft`
- Typography: `--font-main: "Nunito", sans-serif`

Components consume these tokens exclusively via `var(--name)`; no hard-coded color literals appear in component stylesheets beyond what is shown above. The same token set is referenced from `App.css`, `Assistant.css`, and `index.css`.

**Per-component CSS files mirror JSX components.** Each component under `src/components/` has a sibling stylesheet under `src/styles/` (e.g. `Background.jsx` ↔ `Background.css`, `AboutStaff.jsx` ↔ `AboutStaff.css`, `LoadingModal.jsx` ↔ `LoadingModal.css`). This keeps component-scoped rules co-located with their markup.

**BEM-like naming without a preprocessor.** Class names use lowercase kebab-case dot selectors (`.content`, `.card`, `.chat-message.user`, `.loading-modal.visible`) rather than a formal BEM or utility framework. Modifier classes are appended directly to the base class (e.g. `.chat-message.user`, `.chat-message.assistant`, `.loading-modal.visible`).

**Responsive strategy is ad-hoc and breakpoint-based.** Breakpoints are written inline with `@media (max-width: 768px)` (see `AboutStaff.css`) and `clamp()` fluid spacing is used where available. There is no single responsive config file; each component decides its own breakpoints.

**Global base styles override native elements.** `index.css` resets and restyles `h1–h6`, `p`, `a`, `button`, `input`, `textarea`, `ul`, `ol`, and `img` so every page inherits consistent typography, link color (`--green-secondary`), button style (green primary, hover to secondary), and rounded inputs.

**Animations are pure CSS.** The falling musical notes in `Background.css` use `@keyframes fall` with `animation-iteration-count: infinite`; the loading modal uses an opacity transition driven by a `.visible` class.

## Conventions and Constraints

- **All visual values go through CSS variables.** Colors, shadows, and font families are read from `--*` variables defined in `:root` in `src/index.css`; component styles reference them via `var(--...)` rather than hard-coded hex values.
- **One CSS file per component**, placed in `src/styles/` alongside the corresponding `src/components/` JSX file, keeping styling colocated with markup.
- **Class names are lowercase kebab-case**; modifiers are suffixes on the base class (e.g. `.chat-message.user`, `.loading-modal.visible`).
- **Global defaults in `index.css`** establish the baseline for headings, paragraphs, links, buttons, inputs, and images, so individual components rarely need to re-declare base typography.
- **Responsive changes are scoped per component** using `@media (max-width: ...)` blocks and `clamp()` for fluid spacing; there is no shared responsive mixin or breakpoint map.
- **No CSS-in-JS, Tailwind, or SCSS** is present — the project relies entirely on standard CSS processed by Vite.