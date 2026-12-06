#!/usr/bin/env node
/* Wiring check for a src/season-themes theme. Prints PASS/FAIL/WARN lines.
 * Usage: node .qoder/skills/theme-maker/scripts/verify-theme.mjs <id> [--all]
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MUSIC = ["🎵", "🎶", "♪", "♩", "🎼", "🎹", "🎷", "🎺", "🎻"];
const MOTIONS = ["fall", "sway", "rise", "drift", "twinkle", "bob"];

const results = [];
const pass = (m) => results.push(["PASS", m]);
const fail = (m) => results.push(["FAIL", m]);
const warn = (m) => results.push(["WARN", m]);
const info = (m) => results.push(["INFO", m]);

function findRoot() {
  const starts = [process.cwd(), dirname(fileURLToPath(import.meta.url))];
  for (const start of starts) {
    let dir = start;
    for (let i = 0; i < 8; i += 1) {
      if (existsSync(join(dir, "src", "season-themes", "index.js"))) return dir;
      const parent = dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  return null;
}

const root = findRoot();
if (!root) {
  console.log("FAIL  could not locate src/season-themes from " + process.cwd());
  process.exit(1);
}

const themesDir = join(root, "src", "season-themes");
const indexSrc = readFileSync(join(themesDir, "index.js"), "utf8");
const read = (f) => {
  try {
    return readFileSync(join(themesDir, f), "utf8");
  } catch {
    return "";
  }
};
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");

/* Contract = tokens the machinery actually knows about. */
function contractTokens() {
  const known = new Set();
  for (const f of ["base.css", "default.css"]) {
    for (const m of stripComments(read(f)).matchAll(/(--[A-Za-z0-9-]+)\s*:/g)) {
      known.add(m[1]);
    }
    for (const m of stripComments(read(f)).matchAll(/var\((--[A-Za-z0-9-]+)/g)) {
      known.add(m[1]);
    }
  }
  return known;
}

function registryIds() {
  const body = indexSrc.slice(indexSrc.indexOf("export const SEASONS"));
  return [...body.matchAll(/^ {2}([a-z0-9-]+): \{/gm)].map((m) => m[1]);
}

function registryEntry(id) {
  const body = indexSrc.slice(indexSrc.indexOf("export const SEASONS"));
  const start = body.indexOf("\n  " + id + ": {");
  if (start < 0) return null;
  const end = body.indexOf("\n  },", start);
  return body.slice(start, end < 0 ? body.length : end);
}

function checkTheme(id, known) {
  const file = id + ".css";
  if (!existsSync(join(themesDir, file))) {
    fail(id + ": no " + file + " in src/season-themes");
    return;
  }
  pass(id + ": " + file + " exists");

  const css = stripComments(read(file));

  /* every rule must be scoped to this theme, or switching back leaves traces */
  const selectors = [...css.matchAll(/([^{}]*)\{/g)]
    .map((m) => m[1].trim())
    .filter(Boolean)
    .flatMap((s) => s.split(",").map((x) => x.trim()));
  const scope = 'html[data-season="' + id + '"]';
  const escaped = selectors.filter((s) => !s.includes(scope));
  if (escaped.length === 0 && selectors.length > 0) {
    pass(id + ": all " + selectors.length + " rules scoped to " + scope);
  } else {
    fail(
      id + ": " + escaped.length + " rule(s) not scoped to " + scope + " -> " +
        escaped.slice(0, 4).join(" | ")
    );
  }

  /* unknown tokens are typos that silently do nothing (or linger as dead code) */
  const local = new Set();
  for (const m of css.matchAll(/var\((--[A-Za-z0-9-]+)/g)) local.add(m[1]);
  const declared = [...css.matchAll(/(--[A-Za-z0-9-]+)\s*:/g)].map((m) => m[1]);
  const unknown = [...new Set(declared)].filter((t) => !known.has(t) && !local.has(t));
  if (unknown.length === 0) {
    pass(id + ": " + new Set(declared).size + " tokens all in the contract");
  } else {
    fail(id + ": tokens nothing reads -> " + unknown.join(", "));
  }

  if (!new RegExp('import "\\./' + id + '\\.css"').test(indexSrc)) {
    fail(id + ": not imported by index.js");
  } else {
    pass(id + ": imported by index.js");
  }

  const entry = registryEntry(id);
  if (!entry) {
    fail(id + ": no SEASONS registry entry");
    return;
  }
  pass(id + ": registry entry present");

  if (!/label:/.test(entry)) warn(id + ": registry entry has no label");

  const layers = [...entry.matchAll(/glyphs: \[([^\]]*)\][\s\S]*?count: (\d+)[\s\S]*?motion: "([a-z]+)"/g)];
  if (layers.length === 0) {
    warn(id + ": registry entry declares no layers");
    return;
  }

  const badMotion = layers.map((l) => l[3]).filter((m) => !MOTIONS.includes(m));
  if (badMotion.length) {
    fail(id + ": motion(s) without a keyframe in base.css -> " + badMotion.join(", "));
  } else {
    pass(id + ": " + layers.length + " layers, motions all supported");
  }

  let total = 0;
  let music = 0;
  for (const l of layers) {
    const glyphs = l[1].split(",").map((g) => g.trim().replace(/^["'`]|["'`]$/g, ""));
    const count = Number(l[2]);
    total += count;
    const isMusic = glyphs.some((g) => MUSIC.includes(g));
    const isNoteLayer = glyphs.every((g) => MUSIC.includes(g) || g === "");
    if (isNoteLayer) music += count;
  }
  const pct = total ? Math.round((music / total) * 100) : 0;
  if (pct >= 12 && pct <= 30) {
    pass(id + ": musical notes " + pct + "% of " + total + " falling glyphs");
  } else {
    warn(id + ": musical notes " + pct + "% of " + total + " — house rule is ~20%");
  }
}

const known = contractTokens();
const args = process.argv.slice(2);
const all = args.includes("--all");
const id = args.find((a) => !a.startsWith("--"));

if (all) {
  for (const rid of registryIds().filter((x) => x !== "default")) checkTheme(rid, known);
} else if (!id) {
  console.log("FAIL  usage: verify-theme.mjs <theme-id> | --all");
  process.exit(1);
} else {
  checkTheme(id, known);
}

const active = (indexSrc.match(/export const ACTIVE_SEASON = "([^"]+)"/) || [])[1];
if (!all && id) {
  if (active === id) info("ACTIVE_SEASON is already \"" + id + "\"");
  else info("ACTIVE_SEASON is \"" + active + "\" — preview with ?season=" + id + " on the dev server");
}

for (const [kind, msg] of results) console.log(kind.padEnd(5) + msg);
const fails = results.filter((r) => r[0] === "FAIL").length;
const warns = results.filter((r) => r[0] === "WARN").length;
console.log(
  (fails ? "FAILED " : "OK ") + results.filter((r) => r[0] === "PASS").length +
    " checks, " + fails + " failures, " + warns + " warnings"
);
process.exit(fails ? 1 : 0);
