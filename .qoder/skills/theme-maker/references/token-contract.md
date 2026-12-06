# Theme Token Contract

Everything a theme may set, what it paints, and the value it falls back to when
the theme omits it. Fallbacks come from `default.css` (declared on `:root`, so
it is both the original look and the safety net) or from `base.css`.

## File map

| File | Role |
| --- | --- |
| `index.js` | `ACTIVE_SEASON` pointer, `SEASONS` registry, `applySeason()`, `seasonColor()`, dev-only `?season=` preview |
| `base.css` | token contract, legacy aliases, Bootstrap chrome bridge, decoration machinery, `@keyframes season-*` |
| `default.css` | original green palette on `:root` — a no-op theme, never decorated |
| `<id>.css` | one theme: sections 1 palette, 2 chrome bridge, 3 decoration, 4 component flourishes |
| `SeasonDecor.jsx` | renders ambient/scene/trim from the registry. Theme-agnostic: never edit it to add a theme |

Grep patterns: `--deco-`, `--nav-`, `season-particle--`, `registryEntry`, `ACTIVE_SEASON`.

## 1 — palette

| Token | Paints | Fallback (default) |
| --- | --- | --- |
| `--surface` | card, input, modal background | `#ffffff` |
| `--surface-alt` | recessed fills: code blocks, chips, hover | `#f8fef9` |
| `--page-bg` | body colour, sits under `--deco-wash` | `#f8fef9` |
| `--accent` | primary brand fill: buttons, navbar base, user chat bubble | `#25d366` |
| `--accent-strong` | hover/pressed, links | `#128c7e` |
| `--accent-deep` | headings, high-emphasis text on soft fills | `#075e54` |
| `--accent-soft` | tags, tints, selected rows | `#dcf8c6` |
| `--accent-contrast` | text drawn on `--accent` | `#ffffff` |
| `--text` / `--text-muted` | body copy / secondary copy | `#033333` / `#4b6b5c` |
| `--heading` | `h1`–`h6` | `#075e54` |
| `--link` | anchors | `#128c7e` |
| `--line` | every border and rule | `#d9f3e2` |
| `--shadow-soft` | card, modal, bubble, FAB shadow | `0 2px 6px rgba(0,0,0,.08)` |
| `--radius-card` | card corner radius | `12px` (base.css) |

Theme-local supporting hues are allowed when a theme needs more than five
accents (`--rust`, `--olive`, `--blossom`). Declare them in section 1 and read
them with `var()` somewhere in the same file — an unused one is dead code and
the verifier fails it.

## 2 — chrome bridge

| Token | Paints | Notes |
| --- | --- | --- |
| `--bs-success-rgb` | Bootstrap `.bg-success` navbar fill | consumed as `rgba(…)!important`; a theme must set this, not `background-color` |
| `--nav-bg-image` | navbar gradient overlay | bootstrap never sets it, so it always wins |
| `--nav-fg` / `--nav-fg-muted` | brand + link text and their dimmed state | must read on the gradient's *lightest* stop |
| `--nav-toggle-line` | hamburger border | translucent ink on pale navbars, faint white on saturated ones |
| `--nav-toggle-icon` | hamburger bars (SVG data URI) | base.css default is Bootstrap's white 55%; pale navbars must swap in a dark stroke, `stroke-width='2.5'` |
| `--loader-bg` | `LoadingModal.css` spinner backdrop | |
| `--hero-veil` / `--hero-veil-tint` | `BackgroundImage.jsx` overlay colour + gradient over the hero photo | `--hero-veil-tint: none` in default |
| `--btn-primary-bg` | inline-styled primary buttons (e.g. `RecitalModal`) | keeps them legible without touching components |
| `--sel-bg` / `--sel-fg` | `html ::selection` in base.css | |

`loaderColor` / `iconColor` are registry (JS) fields, not tokens: the lord-icon
spinner and social icons take literal colour strings.

## 3 — decoration

| Token | Read by | Effect |
| --- | --- | --- |
| `--deco-wash` | `.season-decor__wash` | fixed sky gradient behind content; end its last stop on `--page-bg` so sticky bands don't show an edge |
| `--deco-edge` | `.season-decor__edge`, particle `text-shadow` | inset vignette (frost / haze / warmth) |
| `--deco-particle-ink` | `.season-particle` | tints text glyphs only; emoji ignore it |
| `--deco-strip` | `.season-decor__trim::before` | garland/candy-cane band across the header |
| `--deco-trim-opacity` | `.season-decor__trim` | 0 hides the trim layer entirely |
| `--deco-bulb-filter` | `.season-decor__bulb` | glow around each bulb |

## 4 — component flourishes

Free-form, but every selector must still contain `html[data-season="<id>"]`.
Existing hooks: `.card`, `.header-bar`, `.tag`, `button`, `.chat-message.user`,
`.chat-message.assistant`, `.ask-ai-fab`, `.season-decor__bulb:nth-child(…)`,
`::-webkit-scrollbar*`.

## Registry fields (`SEASONS` in index.js)

```js
label: "display name",
loaderColor: "#hex",   // lord-icon spinner
iconColor: "#hex",     // social icon discs
trim: { count, glyphs: [], size: [min, max] } | null,
layers: [{ glyphs: [], count, motion, size: [min, max], opacity: [min, max], duration: [min, max], drift: [min, max] }]
```

| motion | path | needs `drift` | needs `opacity` | start |
| --- | --- | --- | --- | --- |
| `fall` | straight down | yes (±) | yes | top |
| `sway` | down + rotate, side to side | yes (±) | yes | top |
| `rise` | up + scale | yes | yes | bottom |
| `drift` | across the screen | no (fixed) | yes | `top: 4–38vh`, off-screen left |
| `twinkle` | pulse in place | no | no | airborne `top: 6–82vh` |
| `bob` | hover up/down | yes | yes | airborne `top: 6–82vh` |

`SeasonDecor.jsx` assigns `animationDelay: -rand([0, duration[1]])`, so the
screen is already full on first paint. `prefers-reduced-motion` disables all
season animation from base.css — do not repeat it per theme.

House rule: ~80% seasonal glyphs, ~20% musical notes in one dedicated layer
(`🎵 🎶 ♪ ♩ 🎹 🎷 🎺 🎻 🎼`). `Background.jsx` returns `null` while
`CURRENT_SEASON !== "default"`, so its 10 legacy notes never stack on top.

## JS consumers

| File | Reads |
| --- | --- |
| `App.jsx` | `import "./season-themes"` (side effect) + renders `<SeasonDecor />` above `<Background />` |
| `components/Background.jsx` | `CURRENT_SEASON` — stands down for any season |
| `components/LoadingModal.jsx` | `seasonColor("loaderColor", "#25D366")` |
| `components/SocMedIcons.jsx` | `seasonColor("iconColor", "#033333")` |

## Legacy aliases — read-only

`--green-primary`, `--green-secondary`, `--green-dark`, `--green-light`,
`--white`, `--background`, `--text-dark`, `--text-light`, `--border-color` are
derived in base.css from the semantic tokens. A theme that sets one of these is
a bug: it hides the real token and leaks across themes.
