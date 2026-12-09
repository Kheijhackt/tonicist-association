import { useContext, useLayoutEffect, useMemo, useRef } from "react";
import ContentContext from "../utils/ContentContext";
import "../styles/Collection.css";

// Layout footprint. The canvas is always as wide as the page column (no
// horizontal scrolling) and grows only as tall as the grid of cells needs, so
// the whole page scrolls vertically like any other screen.
// Spacing scales with the available width: a phone collage sits tight, a
// desktop one gets air around every card.
const GAP_RATIO = 0.035;
const MIN_GAP = 10;
const MAX_GAP = 30;
const MAX_ROTATION = 45;
const LONG_TITLE = 28;
const DRIFT_MIN = 5;
const DRIFT_MAX = 11;
// A viewport size change this large invalidates the seeded scatter, so the
// cards are re-scattered. Smaller changes (e.g. a scrollbar appearing) only
// re-measure and clamp, which keeps the layout stable.
const MATERIAL_RESIZE_PX = 48;
const RELAYOUT_DEBOUNCE_MS = 150;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// Translation bounds that keep a card's whole rotated footprint on the board.
// halfW/halfH are the oriented box's half extents; on an axis where the box is
// larger than the board, the range collapses to the board's midpoint.
function rotatedBounds(card, width, height) {
  const radians = (card.angle * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(radians));
  const absSin = Math.abs(Math.sin(radians));
  const halfW = (card.w * absCos + card.h * absSin) / 2;
  const halfH = (card.w * absSin + card.h * absCos) / 2;
  const minX = halfW * 2 > width ? width / 2 - card.w / 2 : halfW - card.w / 2;
  const maxX = halfW * 2 > width ? width / 2 - card.w / 2 : width - halfW - card.w / 2;
  const minY = halfH * 2 > height ? height / 2 - card.h / 2 : halfH - card.h / 2;
  const maxY = halfH * 2 > height ? height / 2 - card.h / 2 : height - halfH - card.h / 2;
  return { minX, maxX, minY, maxY };
}

// Pull a card back inside the board without touching its heading.
function clampCard(card, width, height) {
  const bounds = rotatedBounds(card, width, height);
  card.x = clamp(card.x, bounds.minX, bounds.maxX);
  card.y = clamp(card.y, bounds.minY, bounds.maxY);
}

// Scatter cards over a shuffled grid so neighbours are not reading order, then
// give each one its own slow heading. `gap` is the breathing room the grid keeps
// between neighbouring cards at the current board width.
function seedCards(cards, width, height, cols, rows, gap) {
  const cells = Array.from({ length: cols * rows }, (_, index) => index);
  for (let index = cells.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [cells[index], cells[swap]] = [cells[swap], cells[index]];
  }

  const cellWidth = width / cols;
  const cellHeight = height / rows;
  const inset = gap / 2;
  cards.forEach((card, index) => {
    const cell = cells[index % cells.length];
    const col = cell % cols;
    const row = Math.floor(cell / cols);
    // Keep half a gap on each side of the cell so neighbours stay readable even
    // before the collision pass runs.
    const jitterX =
      cellWidth > card.w + gap ? inset + Math.random() * (cellWidth - card.w - gap) : 0;
    const jitterY =
      cellHeight > card.h + gap ? inset + Math.random() * (cellHeight - card.h - gap) : 0;

    // Long titles stay closer to level so they remain readable.
    const limit = card.title.length > LONG_TITLE ? 12 : 32;
    card.angle = (Math.random() * 2 - 1) * Math.min(MAX_ROTATION, limit);
    const bounds = rotatedBounds(card, width, height);

    card.x = clamp(col * cellWidth + jitterX, bounds.minX, bounds.maxX);
    card.y = clamp(row * cellHeight + jitterY, bounds.minY, bounds.maxY);

    const speed = DRIFT_MIN + Math.random() * (DRIFT_MAX - DRIFT_MIN);
    const heading = Math.random() * Math.PI * 2;
    card.vx = Math.cos(heading) * speed;
    card.vy = Math.sin(heading) * speed;
    card.wobble = 0.6 + Math.random() * 0.8;
    card.phase = Math.random() * Math.PI * 2;
  });

  // The grid only knows unrotated boxes, so rotated corners can still meet a
  // neighbour. Relax the fresh scatter before it is painted.
  settleCards(cards, width, height);
}

function applyTransform(card) {
  card.el.style.transform = `translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(
    2,
  )}px, 0) rotate(${card.angle.toFixed(2)}deg)`;
}

// Rotated-card collision geometry. A card rotates about its centre, so its
// footprint is an oriented box rather than the unrotated w x h rectangle.
// A separating-axis test over the four face normals returns the shallowest
// overlap and a contact normal pointing from b towards a, or null when the
// two boxes are apart.
function rotatedOverlap(a, b) {
  const angleA = (a.angle * Math.PI) / 180;
  const angleB = (b.angle * Math.PI) / 180;
  const cosA = Math.cos(angleA);
  const sinA = Math.sin(angleA);
  const cosB = Math.cos(angleB);
  const sinB = Math.sin(angleB);
  const dx = b.x + b.w / 2 - (a.x + a.w / 2);
  const dy = b.y + b.h / 2 - (a.y + a.h / 2);
  const axes = [
    [cosA, sinA],
    [-sinA, cosA],
    [cosB, sinB],
    [-sinB, cosB],
  ];

  let overlap = Infinity;
  let nx = 0;
  let ny = 0;
  for (const [ux, uy] of axes) {
    const radiusA =
      (a.w / 2) * Math.abs(ux * cosA + uy * sinA) +
      (a.h / 2) * Math.abs(ux * -sinA + uy * cosA);
    const radiusB =
      (b.w / 2) * Math.abs(ux * cosB + uy * sinB) +
      (b.h / 2) * Math.abs(ux * -sinB + uy * cosB);
    const distance = dx * ux + dy * uy;
    const projection = radiusA + radiusB - Math.abs(distance);
    if (projection <= 0) return null;
    if (projection < overlap) {
      overlap = projection;
      const sign = distance >= 0 ? -1 : 1;
      nx = ux * sign;
      ny = uy * sign;
    }
  }
  return { overlap, nx, ny };
}

// Gentle elastic separation: overlapping cards push each other apart along the
// contact normal and trade a damped amount of speed.
function resolveContact(a, b, nx, ny, overlap) {
  const shift = overlap / 2 + 0.4;
  if (!a.paused) {
    a.x += nx * shift;
    a.y += ny * shift;
  }
  if (!b.paused) {
    b.x -= nx * shift;
    b.y -= ny * shift;
  }

  const aAlong = a.vx * nx + a.vy * ny;
  const bAlong = b.vx * nx + b.vy * ny;
  if (!a.paused) {
    const target = (b.paused ? Math.abs(aAlong) || 1 : bAlong) * 0.92;
    a.vx += (target - aAlong) * nx;
    a.vy += (target - aAlong) * ny;
  }
  if (!b.paused) {
    const target = (a.paused ? -(Math.abs(bAlong) || 1) : aAlong) * 0.92;
    b.vx += (target - bAlong) * nx;
    b.vy += (target - bAlong) * ny;
  }
}

// Static relaxation used when scattering: push seeded cards apart before the
// first paint so a fresh collage never starts with intersecting rectangles.
function settleCards(cards, width, height) {
  const maxPasses = 32;
  for (let pass = 0; pass < maxPasses; pass += 1) {
    let collided = false;
    for (let first = 0; first < cards.length; first += 1) {
      for (let second = first + 1; second < cards.length; second += 1) {
        const a = cards[first];
        const b = cards[second];
        const contact = rotatedOverlap(a, b);
        if (!contact) continue;
        collided = true;
        const shift = contact.overlap / 2 + 0.5;
        a.x += contact.nx * shift;
        a.y += contact.ny * shift;
        b.x -= contact.nx * shift;
        b.y -= contact.ny * shift;
      }
    }
    for (const card of cards) {
      clampCard(card, width, height);
    }
    if (!collided) return;
  }
}

// Whether any two rotated cards still intersect. Used to validate a scatter
// before it is painted.
function cardsOverlap(cards) {
  for (let first = 0; first < cards.length; first += 1) {
    for (let second = first + 1; second < cards.length; second += 1) {
      if (rotatedOverlap(cards[first], cards[second])) return true;
    }
  }
  return false;
}

function step(cards, width, height, deltaSeconds, now) {
  for (const card of cards) {
    if (card.paused) continue;
    const sway = Math.sin(now * 0.0004 * card.wobble + card.phase) * 3;
    const bob = Math.cos(now * 0.00033 * card.wobble + card.phase) * 3;
    card.x += (card.vx + sway) * deltaSeconds;
    card.y += (card.vy + bob) * deltaSeconds;

    const bounds = rotatedBounds(card, width, height);
    if (card.x <= bounds.minX) {
      card.x = bounds.minX;
      card.vx = Math.abs(card.vx) || 1;
    } else if (card.x >= bounds.maxX) {
      card.x = bounds.maxX;
      card.vx = -Math.abs(card.vx) || -1;
    }
    if (card.y <= bounds.minY) {
      card.y = bounds.minY;
      card.vy = Math.abs(card.vy) || 1;
    } else if (card.y >= bounds.maxY) {
      card.y = bounds.maxY;
      card.vy = -Math.abs(card.vy) || -1;
    }
  }

  for (let first = 0; first < cards.length; first += 1) {
    for (let second = first + 1; second < cards.length; second += 1) {
      const a = cards[first];
      const b = cards[second];
      if (a.paused && b.paused) continue;
      const contact = rotatedOverlap(a, b);
      if (contact) resolveContact(a, b, contact.nx, contact.ny, contact.overlap);
    }
  }

  // Corrections can push a card past the edge; pull it back without changing
  // its heading so it drifts away on the next bounce.
  for (const card of cards) {
    clampCard(card, width, height);
  }
}

export default function Collection() {
  const rawContents = useContext(ContentContext);
  const section = rawContents?.collection;
  const items = useMemo(
    () => (Array.isArray(section?.items) ? section.items : []),
    [section],
  );
  const title = typeof section?.title === "string" && section.title ? section.title : "Collection";

  const canvasRef = useRef(null);
  const cardRefs = useRef([]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || items.length === 0) return undefined;

    const elements = cardRefs.current.slice(0, items.length).filter(Boolean);
    if (!elements.length) return undefined;

    const cards = elements.map((el, index) => ({
      el,
      title: String(items[index]?.title || ""),
      w: el.offsetWidth || 200,
      h: el.offsetHeight || 96,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      paused: false,
      wobble: 1,
      phase: 0,
    }));

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let cols = 1;
    let rows = 1;
    let rafId = 0;
    let lastTime = 0;
    let running = false;
    // Board width at the last scatter, and the pending debounce.
    let seededWidth = 0;
    let relayoutTimer = 0;
    // Grows only when the rotated footprints do not fit the default board.
    let boardScale = 1;
    // Spacing between cards, recomputed from the board width on every measure.
    let gap = MIN_GAP;

    function measure() {
      // The canvas fills the page column, so the board is exactly as wide as the
      // space the layout gives it and cards never push the page sideways. The
      // height only grows with the number of rows the cards need.
      width = Math.max(1, canvas.clientWidth);
      gap = Math.round(Math.min(MAX_GAP, Math.max(MIN_GAP, width * GAP_RATIO)));
      const widest = cards.reduce((max, card) => Math.max(max, card.w), 0);
      const tallest = cards.reduce((max, card) => Math.max(max, card.h), 0);
      cols = Math.max(1, Math.floor((width + gap) / (widest + gap)));
      rows = Math.ceil(cards.length / cols);
      height = Math.round((rows * (tallest + gap) + gap) * boardScale);
      canvas.style.height = `${height}px`;
    }

    function clampCards() {
      for (const card of cards) {
        clampCard(card, width, height);
        applyTransform(card);
      }
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (!running || document.hidden) {
        lastTime = now;
        return;
      }
      const deltaSeconds = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;
      step(cards, width, height, deltaSeconds, now);
      for (const card of cards) applyTransform(card);
    }

    function start() {
      if (running || reduceMotion.matches) return;
      running = true;
      lastTime = performance.now();
      if (!rafId) rafId = requestAnimationFrame(frame);
    }

    function onMotionChange() {
      if (reduceMotion.matches) {
        running = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        start();
      }
    }

    // The hover/focus hold keeps a card still long enough to be clicked.
    const releaseCards = cards.map((card) => {
      const hold = () => {
        card.paused = true;
        card.el.classList.add("is-held");
      };
      const release = () => {
        card.paused = false;
        card.el.classList.remove("is-held");
      };
      card.el.addEventListener("pointerenter", hold);
      card.el.addEventListener("pointerleave", release);
      card.el.addEventListener("focus", hold);
      card.el.addEventListener("blur", release);
      return () => {
        card.el.removeEventListener("pointerenter", hold);
        card.el.removeEventListener("pointerleave", release);
        card.el.removeEventListener("focus", hold);
        card.el.removeEventListener("blur", release);
        card.el.classList.remove("is-held");
      };
    });

    // A real measurement after the first layout, then a scatter that fits it.
    function remeasureCards() {
      for (const card of cards) {
        card.w = card.el.offsetWidth || card.w;
        card.h = card.el.offsetHeight || card.h;
      }
    }

    // Small change: keep the scatter, but fit the card sizes and board.
    function fitLayout() {
      remeasureCards();
      measure();
      clampCards();
    }

    // Scatter and settle. If the rotated footprints still do not fit, give the
    // board more vertical room and try a fresh scatter. Sparse collages return
    // after the first attempt, so this only grows when content volume demands.
    function scatter() {
      boardScale = 1;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        measure();
        seedCards(cards, width, height, cols, rows, gap);
        clampCards();
        if (!cardsOverlap(cards)) return;
        if (attempt < 2) boardScale *= 1.35;
      }
    }

    // Material change: the old scatter no longer fits, so reseed it. Paused
    // state lives on the card and is deliberately left untouched.
    function reseedLayout() {
      remeasureCards();
      scatter();
      // Record the width the scatter was built for. The canvas height is ours to
      // set, so only a width change can invalidate the layout.
      seededWidth = canvas.clientWidth;
    }

    function scheduleLayout() {
      window.clearTimeout(relayoutTimer);
      relayoutTimer = window.setTimeout(() => {
        relayoutTimer = 0;
        const material = Math.abs(canvas.clientWidth - seededWidth) >= MATERIAL_RESIZE_PX;
        if (material) reseedLayout();
        else fitLayout();
      }, RELAYOUT_DEBOUNCE_MS);
    }

    remeasureCards();
    scatter();
    seededWidth = canvas.clientWidth;

    // The card width changes across the mobile breakpoint and the first render
    // may happen in a background tab at a different size. Watch the canvas, whose
    // width follows the page column, and keep the window listener as a fallback
    // for browsers whose observer coalesces differently.
    const resizeObserver =
      typeof ResizeObserver === "function" ? new ResizeObserver(scheduleLayout) : null;
    resizeObserver?.observe(canvas);
    window.addEventListener("resize", scheduleLayout);

    const onVisibility = () => {
      lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);
    reduceMotion.addEventListener?.("change", onMotionChange);

    start();

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(relayoutTimer);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", scheduleLayout);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener?.("change", onMotionChange);
      releaseCards.forEach((release) => release());
      canvas.style.height = "";
      for (const card of cards) card.el.style.transform = "";
    };
  }, [items]);

  return (
    <div className="collection-page">
      <h1>{title}</h1>
      {items.length === 0 ? (
        <div className="card collection-empty">
          <p>
            No pieces have been collected yet. As soon as the recap videos list their chapters,
            they will drift in here.
          </p>
        </div>
      ) : (
        <>
          <p className="collection-hint">
            Every piece our community has ever brought to the stage, gathered in one place. Choose
            a card to watch the performance.
          </p>
          <div className="collection-canvas" ref={canvasRef}>
            {items.map((item, index) => (
              <a
                key={item.link || `${item.videoId}-${index}`}
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                className="card collection-card"
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.title}
              >
                <span className="collection-card__title">{item.title}</span>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
