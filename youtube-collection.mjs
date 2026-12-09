// youtube-collection.mjs
// Keyless helpers that turn a recap video's description into timestamped
// collection entries. YouTube exposes no chapter API without a key, so the
// timestamp lines typed into the description are the only source of truth.

const browserHeaders = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "accept-language": "en-US,en;q=0.9",
};

// "2:46 Title", "02:46 - Title" and "1:02:46 — Title" are the formats seen in
// practice. The separator is optional and only stripped when it is leading.
const CHAPTER_LINE = /^\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*(?:[-–—]\s+)?(.+?)\s*$/;

// These two chapter types are production extras, not musical pieces.
const EXCLUDED_TITLE = /programme\s*notes?|group\s*screenshots?/i;

const DESCRIPTION_TIMEOUT_MS = 10_000;

/** Convert "2:46" or "1:02:46" to whole seconds. */
export function timestampToSeconds(timestamp) {
  const parts = String(timestamp ?? "")
    .split(":")
    .map((part) => Number.parseInt(part, 10));
  if (parts.some((part) => Number.isNaN(part))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

/**
 * Parse the chapter lines out of a video description.
 * Lines without a leading timestamp (intro/outro notes, performer headers, prose)
 * are ignored, as are the production extras that are not musical pieces.
 * @param {string} description
 * @returns {{ title: string, timestamp: string, startSeconds: number }[]}
 */
export function parseChapterDescription(description) {
  const chapters = [];
  const seen = new Set();
  const lines = String(description ?? "").split(/\r?\n/);
  for (const line of lines) {
    const match = CHAPTER_LINE.exec(line);
    if (!match) continue;
    const [, timestamp, rawTitle] = match;
    const title = rawTitle.trim();
    if (!title || !isPieceTitle(title)) continue;
    const startSeconds = timestampToSeconds(timestamp);
    if (startSeconds === null || seen.has(startSeconds)) continue;
    seen.add(startSeconds);
    chapters.push({ title, timestamp, startSeconds });
  }
  return chapters.sort((a, b) => a.startSeconds - b.startSeconds);
}

// Production extras and stray pasted glyphs are not musical pieces.
function isPieceTitle(title) {
  if (EXCLUDED_TITLE.test(title.replace(/\s+/g, " "))) return false;
  return Boolean(title.replace(/\uFFFD/g, "").trim());
}

/** Read the JSON object that follows a marker in a page's inline script. */
function extractJsonObject(html, marker, fromIndex = 0) {
  const markerIndex = html.indexOf(marker, fromIndex);
  if (markerIndex === -1) return null;
  const start = html.indexOf("{", markerIndex);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < html.length; index += 1) {
    const char = html[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(start, index + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

// The watch page repeats the marker: once as the real payload and again in
// player bootstrap code. Try each occurrence so a partial first blob (observed
// on some responses) cannot hide the payload that carries `videoDetails`; when
// none has it, return the first parsed object so the caller still reports the
// same "did not expose video details" error.
function extractPlayerResponse(html) {
  const marker = "ytInitialPlayerResponse";
  let fallback = null;
  let searchFrom = 0;
  while (searchFrom !== -1) {
    const markerIndex = html.indexOf(marker, searchFrom);
    if (markerIndex === -1) break;
    const parsed = extractJsonObject(html, marker, searchFrom);
    if (parsed?.videoDetails && typeof parsed.videoDetails === "object") return parsed;
    if (fallback === null && parsed) fallback = parsed;
    searchFrom = markerIndex + marker.length;
  }
  return fallback;
}

/**
 * Fetch a video's description from its public watch page. Resolves to an empty
 * description only when the page exposes an explicit empty `shortDescription`.
 * Throws when the page cannot be fetched, and also when the page loads but does
 * not expose player data or the `shortDescription` field (consent interstitial,
 * bot challenge, or markup change), so callers can tell "no chapters" from
 * "unknown" and avoid deleting rows for videos the scan could not actually read.
 * @returns {Promise<string>}
 */
export async function fetchVideoDescription(videoId, options = {}) {
  if (!videoId) return "";
  const timeoutMs = options.timeoutMs ?? DESCRIPTION_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(
      `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&hl=en`,
      { headers: browserHeaders, signal: controller.signal },
    );
    if (!response.ok) {
      throw new Error(`YouTube responded with ${response.status}`);
    }
    const html = await response.text();
    const playerResponse = extractPlayerResponse(html);
    if (!playerResponse?.videoDetails || typeof playerResponse.videoDetails !== "object") {
      throw new Error("YouTube watch page did not expose video details");
    }
    // An absent field means the payload shape changed and the description is
    // unknown, not empty; only an explicit `shortDescription` is trustworthy.
    if (!Object.prototype.hasOwnProperty.call(playerResponse.videoDetails, "shortDescription")) {
      throw new Error("YouTube watch page did not expose a description");
    }
    const description = playerResponse.videoDetails.shortDescription;
    return typeof description === "string" ? description : "";
  } finally {
    clearTimeout(timer);
  }
}

/** Build a YouTube deep link that starts playback at the chapter. */
export function buildTimestampedLink(videoId, startSeconds) {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&t=${Number(startSeconds)}s`;
}
