/* ============================================================================
 * SEASON THEMES — single entry point for the whole website's seasonal skin.
 *
 * HOW TO SWITCH THEME: change ACTIVE_SEASON below. That one line re-skins the
 * entire site (palette, backgrounds, cards, navbar, decorations). No other
 * file needs an edit, and every theme is reversible: set it back to "default"
 * to get the original Tonicist look with zero leftovers.
 *
 * HOW TO ADD A CUSTOM THEME (3 steps, ~10 minutes):
 *   1. Copy one of the *.css files here (winter.css is the richest example)
 *      into `<my-theme>.css`, rename the selector to html[data-season="<my-theme>"]
 *      and change the values you care about. Override only what you want to
 *      change — anything you leave out falls back to default.css.
 *   2. Add an import for it in this file and a registry entry in SEASONS with
 *      the falling layers (glyphs, counts, motion) and the header trim.
 *   3. Set ACTIVE_SEASON = "<my-theme>".
 *
 * Token contract lives in base.css. Component stylesheets read the palette
 * through the legacy aliases (--green-primary etc.) so nothing needs to know
 * which season is active.
 * ==========================================================================*/

import "./base.css";
import "./default.css";
import "./spring.css";
import "./summer.css";
import "./fall.css";
import "./winter.css";

/** THE POINTER — one line to retheme the whole website. */
export const ACTIVE_SEASON = "winter";

/**
 * Decoration recipe per season. Colours/blur/animation names are CSS tokens
 * (see base.css); this registry only decides *what* falls, *how many* and
 * *how fast*, so the visual weight stays tunable from one place.
 *
 * Each season keeps the site's musical notes at roughly one fifth of the
 * falling glyphs (Background.jsx stands down while a season is active, so the
 * notes are never double-counted).
 *
 * motion: "fall" | "sway" | "rise" | "drift" | "twinkle" | "bob"
 */
export const SEASONS = {
  default: {
    label: "Default (original green)",
    trim: null,
    layers: [],
  },

  winter: {
    label: "Winter — Cinamoroll snow",
    loaderColor: "#3E7FA8",
    iconColor: "#1F4C6B",
    trim: { count: 18, glyphs: ["●"], size: [13, 17] },
    layers: [
      {
        glyphs: ["❄", "❅", "❆", "✻", "✼"],
        count: 30,
        motion: "sway",
        size: [11, 27],
        opacity: [0.35, 0.8],
        duration: [10, 20],
        drift: [-70, 70],
      },
      {
        glyphs: ["•", "◦"],
        count: 26,
        motion: "fall",
        size: [7, 14],
        opacity: [0.25, 0.55],
        duration: [14, 26],
        drift: [-20, 20],
      },
      {
        /* text glyphs only: winter tints its sparkles icy-blue, and emoji
           such as ✨ would ignore the colour token */
        glyphs: ["✦", "✧", "❋"],
        count: 12,
        motion: "twinkle",
        size: [10, 20],
        duration: [3, 7],
      },
      {
        glyphs: ["🎵", "🎶", "♪", "♩"],
        count: 17,
        motion: "sway",
        size: [13, 24],
        opacity: [0.25, 0.45],
        duration: [12, 22],
        drift: [-55, 55],
      },
    ],
  },

  spring: {
    label: "Spring — blossom and new leaves",
    loaderColor: "#46A05A",
    iconColor: "#2C6B45",
    trim: { count: 16, glyphs: ["✿"], size: [11, 15] },
    layers: [
      {
        glyphs: ["🌸", "💮", "🌺", "❀"],
        count: 26,
        motion: "sway",
        size: [11, 24],
        opacity: [0.35, 0.7],
        duration: [11, 21],
        drift: [-90, 90],
      },
      {
        glyphs: ["🦋", "🐝"],
        count: 8,
        motion: "bob",
        size: [14, 24],
        opacity: [0.4, 0.7],
        duration: [6, 11],
        drift: [-60, 60],
      },
      {
        glyphs: ["☁️"],
        count: 4,
        motion: "drift",
        size: [26, 46],
        opacity: [0.25, 0.45],
        duration: [45, 80],
      },
      {
        glyphs: ["🎵", "🎶", "♪", "🎹"],
        count: 10,
        motion: "sway",
        size: [13, 24],
        opacity: [0.25, 0.45],
        duration: [12, 22],
        drift: [-70, 70],
      },
    ],
  },

  summer: {
    label: "Summer — seaside daylight",
    loaderColor: "#14867B",
    iconColor: "#0D5F5E",
    trim: { count: 16, glyphs: ["◆"], size: [10, 14] },
    layers: [
      {
        glyphs: ["○", "◦", "❍"],
        count: 22,
        motion: "rise",
        size: [10, 26],
        opacity: [0.2, 0.5],
        duration: [12, 22],
        drift: [-50, 50],
      },
      {
        glyphs: ["✨", "☀️"],
        count: 10,
        motion: "twinkle",
        size: [12, 26],
        duration: [4, 8],
      },
      {
        glyphs: ["🌴", "🍃"],
        count: 9,
        motion: "sway",
        size: [14, 26],
        opacity: [0.25, 0.5],
        duration: [13, 24],
        drift: [-40, 40],
      },
      {
        glyphs: ["🎵", "🎶", "♪", "🎺"],
        count: 10,
        motion: "rise",
        size: [13, 24],
        opacity: [0.25, 0.45],
        duration: [13, 23],
        drift: [-45, 45],
      },
    ],
  },

  fall: {
    label: "Fall — harvest amber",
    loaderColor: "#B5622A",
    iconColor: "#6B3A1F",
    trim: { count: 16, glyphs: ["❖"], size: [11, 15] },
    layers: [
      {
        glyphs: ["🍁", "🍂", "🌰"],
        count: 28,
        motion: "sway",
        size: [13, 28],
        opacity: [0.35, 0.75],
        duration: [9, 18],
        drift: [-110, 110],
      },
      {
        glyphs: ["✦", "✧"],
        count: 10,
        motion: "twinkle",
        size: [9, 16],
        duration: [5, 9],
      },
      {
        glyphs: ["🎵", "🎶", "♪", "🎻"],
        count: 10,
        motion: "sway",
        size: [13, 24],
        opacity: [0.25, 0.45],
        duration: [11, 21],
        drift: [-85, 85],
      },
    ],
  },
};

export function getSeason(id) {
  return SEASONS[id] ?? SEASONS.default;
}

/**
 * Resolve the season for this run. Production always follows ACTIVE_SEASON;
 * the dev server additionally accepts ?season=<id> so themes can be compared
 * without editing code. Visitors never get that escape hatch.
 */
function resolveSeason() {
  if (import.meta.env?.DEV && typeof window !== "undefined") {
    const requested = new URLSearchParams(window.location.search).get("season");
    if (requested && SEASONS[requested]) return requested;
  }
  return SEASONS[ACTIVE_SEASON] ? ACTIVE_SEASON : "default";
}

export const CURRENT_SEASON = resolveSeason();

/** Paint the season onto <html>; returns the id actually applied. */
export function applySeason(id = CURRENT_SEASON) {
  const applied = getSeason(id) === SEASONS.default ? "default" : id;
  document.documentElement.dataset.season = applied;
  return applied;
}

/** Convenience for components that need a concrete colour (inline SVG/emoji). */
export function seasonColor(key, fallback = "#25d366") {
  return getSeason(CURRENT_SEASON)[key] ?? fallback;
}

/* Painted at import time so the first frame already carries the theme. */
if (typeof document !== "undefined") applySeason();
