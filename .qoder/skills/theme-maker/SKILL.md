---
name: theme-maker
description: Add, retune, switch, or verify a switchable visual theme in the Tonicist Association website's src/season-themes system. Use when asked to create a new season or custom theme (Christmas, Lunar New Year, anniversary, campaign skin), re-colour or re-decorate an existing theme, change ACTIVE_SEASON, or confirm a theme stays fully reversible. Not for one-off component styling that bypasses the theme token contract.
argument-hint: <theme-id or theme brief>
when_to_use: Creating, adjusting, switching, or auditing a src/season-themes theme
---

# Theme Maker

## Overview

A theme is one CSS file scoped to `html[data-season="<id>"]` plus one registry
entry in `src/season-themes/index.js`. Switching themes is the single
`ACTIVE_SEASON` line. Themes only set tokens — they never edit component
stylesheets, and `SeasonDecor.jsx` and `base.css` stay untouched.

## Non-negotiables

1. Scope every rule with `html[data-season="<id>"]`. No `:root`, no bare `.card` —
   unscoped rules leak into other themes and break reversibility.
2. Set only contract tokens (see the reference). A token nothing reads is dead
   code; the verifier fails it.
3. Split of responsibility: the registry decides *what* falls, *how many*,
   *how fast*; CSS decides colour, glow, and ambience. Never put colours in the
   registry except `loaderColor`/`iconColor`, which feed JS-string consumers
   (lord-icon spinner, social discs) that cannot read CSS variables.
4. Omit any token whose `default.css` value already fits. Omission is what
   makes `ACTIVE_SEASON = "default"` restore the original site exactly.
5. Falling mix: ~80% seasonal glyphs, ~20% musical notes as one dedicated layer.
   `Background.jsx` returns `null` while a season is active, so its 10 legacy
   notes must never be counted into the ratio.
6. Glyph choice: text glyphs (`❄ ❅ ✻ ✿ ❖ ◆ ❋ ✦ ✧ • ◦ ○`) inherit
   `--deco-particle-ink` and can be tinted; emoji ignore CSS colour entirely.
   Use emoji only when the emoji *is* the picture (`🍁 🌸 🦋 🌴`).
7. Pale navbar: set `--nav-toggle-icon` to a dark-ink stroke and
   `--nav-toggle-line` to translucent ink, or the hamburger renders as an empty
   white box. Check `--nav-fg`/`--nav-fg-muted` against the gradient's lightest
   stop, not its average.
8. Themes are code-only. Never add a user-facing switcher and never key off the
   real date. `?season=<id>` exists behind `import.meta.env.DEV` and is compiled
   out of production builds — keep it that way.

## Add a theme

1. Ask only for what is missing: id, mood, palette anchors, what falls, header
   trim yes/no.
2. Read `src/season-themes/index.js` for the registry shape, then copy the
   section layout of `winter.css` (richest) or `fall.css` (leanest).
3. Write `src/season-themes/<id>.css` with the four numbered sections:
   `1 palette`, `2 chrome bridge`, `3 decoration`, `4 component flourishes`.
4. Register it: add `import "./<id>.css";` and a `SEASONS` entry
   `{ label, loaderColor, iconColor, trim, layers }`.
5. `node .qoder/skills/theme-maker/scripts/verify-theme.mjs <id>` — must end
   `OK … 0 failures`.
6. Preview before switching: start the dev server, open `<url>/?season=<id>`, and
   check Home (hero veil, cards, social discs), `/faqs` (collapsible list), and
   `/assistant` (both bubbles, chips, FAB, input band). Then load
   `?season=default` and confirm it still matches the pre-theme site.
7. Only set `ACTIVE_SEASON = "<id>"` when the user asks to ship it.
8. `npx eslint src/season-themes` and `npm run build`.
9. Stop any dev server you started for verification, kill the whole process
   tree, and confirm the port no longer answers.

## Retune an existing theme

- Palette only → section 1, plus section 2 if the navbar or loader changes.
- More/less falling stuff → registry `count`, nothing in CSS.
- Garland → `trim: { count, glyphs, size }` + `--deco-strip`,
  `--deco-trim-opacity`, `--deco-bulb-filter`.
- Component look → section 4, scoped, tokens first. A literal colour is only
  acceptable for a hue the theme declares as its own supporting variable.
- New motion name → last resort: needs `@keyframes season-<motion>` and
  `.season-particle--<motion>` in `base.css` *and* the motion in the registry.
  Reuse `fall / sway / rise / drift / twinkle / bob` when they read the same.

## Gotchas learned the hard way

- `.App` carries inline `z-index: 1`, so decoration is three layers:
  `--ambient` (0, behind content), `--scene` (2, particles in front with
  `pointer-events: none`), `--trim` (1300, over the sticky navbar). Particles
  drawn only in `--ambient` are invisible on pages with a hero photo.
- Bootstrap's `.bg-success` resolves to `rgba(var(--bs-success-rgb), …) !important`
  → theme the navbar through `--bs-success-rgb` + `--nav-bg-image`, never
  `background-color`.
- Vite's stylesheet emit order varies → chrome rules keep the `html` prefix to
  out-specify Bootstrap. Keep that habit in section 4.
- `SeasonDecor.jsx` builds particle layouts at module scope with no hooks or
  state. Reintroducing `useMemo`/`useState` there triggers React Compiler lint
  errors.
- Negative `animation-delay` is what fills the viewport on first paint; positive
  delays leave the top empty until the cycle turns over.
- The seasonal `button` rule also hits `.navbar-toggler` — base.css already
  neutralises it; don't re-add a fill for the hamburger.

## Resources

- `references/token-contract.md` — every token, what it paints, its fallback,
  the registry field reference, and the JS consumers table.
- `scripts/verify-theme.mjs <id>` or `--all` — checks file, rule scope, unknown
  tokens, import, registry entry, supported motions, and the 80/20 note ratio.
