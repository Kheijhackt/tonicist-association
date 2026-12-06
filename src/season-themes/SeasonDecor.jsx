import { CURRENT_SEASON, getSeason } from "./index";

const rand = ([min, max]) => min + Math.random() * (max - min);

/**
 * SeasonDecor renders the ambient decoration for the season set in
 * season-themes/index.js. Everything it draws comes from the registry (glyphs,
 * counts, motion) plus the active theme's CSS tokens (colour, glow, animation),
 * so a new theme needs no change here.
 *
 * The season is fixed at import time, so the random particle layout is built
 * once here rather than per render — no state, no re-shuffling on re-render.
 */
function buildLayers(season) {
  return season.layers.map((layer) =>
    Array.from({ length: layer.count }, (_, i) => {
      const airborne = layer.motion === "twinkle" || layer.motion === "bob";
      const style = {
        left: `${Math.random() * 100}%`,
        animationDelay: `${-rand([0, layer.duration[1]])}s`,
        animationDuration: `${rand(layer.duration)}s`,
        fontSize: `${rand(layer.size)}px`,
        opacity: layer.opacity ? rand(layer.opacity) : undefined,
        "--drift": `${rand(layer.drift ?? [-30, 30])}px`,
      };
      if (airborne) style.top = `${rand([6, 82])}vh`;
      if (layer.motion === "drift") style.top = `${rand([4, 38])}vh`;
      return {
        key: `${layer.motion}-${i}`,
        glyph: layer.glyphs[i % layer.glyphs.length],
        motion: layer.motion,
        style,
      };
    }),
  );
}

function buildBulbs(season) {
  if (!season.trim) return [];
  const { count, glyphs, size } = season.trim;
  return Array.from({ length: count }, (_, i) => {
    const progress = (i + 0.5) / count;
    return {
      key: `bulb-${i}`,
      glyph: glyphs[i % glyphs.length],
      style: {
        left: `${progress * 100}%`,
        top: `${Math.sin(progress * Math.PI) * 9}px`,
        fontSize: `${rand(size)}px`,
        animationDelay: `${-rand([0, 3.4])}s`,
      },
    };
  });
}

const season = getSeason(CURRENT_SEASON);
const layers = buildLayers(season);
const bulbs = buildBulbs(season);

export default function SeasonDecor() {
  if (!layers.length && !bulbs.length) return null;

  return (
    <>
      <div className="season-decor season-decor--ambient" aria-hidden="true">
        <div className="season-decor__wash" />
        <div className="season-decor__edge" />
      </div>

      <div className="season-decor season-decor--scene" aria-hidden="true">
        {layers.map((particles, layerIndex) => (
          <div className="season-decor__layer" key={layerIndex}>
            {particles.map((p) => (
              <span
                key={p.key}
                className={`season-particle season-particle--${p.motion}`}
                style={p.style}
              >
                {p.glyph}
              </span>
            ))}
          </div>
        ))}
      </div>

      {bulbs.length > 0 && (
        <div className="season-decor season-decor--trim" aria-hidden="true">
          <div className="season-decor__trim">
            {bulbs.map((b) => (
              <span key={b.key} className="season-decor__bulb" style={b.style}>
                {b.glyph}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
