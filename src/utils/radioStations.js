/* ============================================================================
 * RADIO STATION — the single background-music channel for the home page.
 *
 * Live classical radio through the public Radio Browser API
 * (https://www.radio-browser.info): no account, no API key, CORS `*`. Only one
 * station is used so the site does not favour a curated playlist, and no
 * track title is shown: Radio Browser reports `now_playing` as null for it and
 * a browser cannot read ICY metadata out of an <audio> stream, so the piece
 * being played is simply unknowable from the page.
 *
 * The stream URL must be https: the site is served over https and browsers
 * refuse mixed-content media. Radio Browser still registers this station with
 * an http URL even though the host answers on https, hence the upgrade in
 * secureStreamUrl().
 * ==========================================================================*/

/**
 * Mirrors that actually resolve. Radio Browser advertises more, but `nl1` has
 * no DNS record, and asking for it only puts a failed request in the visitor's
 * console. `all.*` is a round-robin pool over the rest.
 */
export const RADIO_BROWSER_MIRRORS = [
  "https://de1.api.radio-browser.info",
  "https://all.api.radio-browser.info",
];

export const RADIO_STATION = {
  id: "960ac54b-0601-11e8-ae97-52543be04c81",
  name: "Your Classical \u2014 Relax",
  stream: "https://relax.stream.publicradio.org/relax.mp3",
  site: "https://www.yourclassical.org/",
  credit: "American Public Media / Your Classical",
};

/**
 * Return a stream URL a page served over https may actually play: pass https
 * through, upgrade plain http, reject anything else.
 */
export function secureStreamUrl(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("https://")) return trimmed;
  if (trimmed.startsWith("http://")) return `https://${trimmed.slice(7)}`;
  return null;
}

export function stationUrlPath(mirror, id = RADIO_STATION.id) {
  return `${mirror}/json/stations/byuuid/${id}`;
}

async function getJson(url, { fetchImpl, timeoutMs, signal }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const abort = () => controller.abort();
  if (signal) {
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
  }
  try {
    const res = await fetchImpl(url, {
      signal: controller.signal,
      headers: { "User-Agent": "tonicist-website background music" },
    });
    if (!res.ok) throw new Error(`Radio Browser responded ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", abort);
  }
}

/**
 * Current stream URL for the station, refreshed from Radio Browser when a
 * mirror reports it healthy. Never throws and never returns nothing: the baked
 * URL is the answer whenever the API is unreachable, so the button works
 * offline from Radio Browser entirely.
 */
export async function resolveStreamUrl({
  fetchImpl = (...args) => fetch(...args),
  mirrors = RADIO_BROWSER_MIRRORS,
  timeoutMs = 6000,
  signal,
} = {}) {
  const baked = secureStreamUrl(RADIO_STATION.stream);

  for (const mirror of mirrors) {
    try {
      const payload = await getJson(stationUrlPath(mirror), {
        fetchImpl,
        timeoutMs,
        signal,
      });
      // /byuuid answers with a one-element list, not the station object.
      const row = Array.isArray(payload) ? payload[0] : payload;
      if (!row || typeof row !== "object") continue;
      if (row.stationuuid && row.stationuuid !== RADIO_STATION.id) continue;
      if (Number(row.lastcheckok) === 0) continue;
      const secure = secureStreamUrl(row.url_resolved);
      if (secure) return secure;
    } catch {
      if (signal?.aborted) break;
    }
  }

  return baked;
}
