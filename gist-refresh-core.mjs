// gist-refresh-core.mjs
// Shared logic for the admin gist refresh endpoints. Not an endpoint itself.
import process from "node:process";
import {
  buildTimestampedLink,
  fetchVideoDescription,
  parseChapterDescription,
  timestampToSeconds,
} from "./youtube-collection.mjs";

const COLLECTION_TITLE = "Collection";
// Watch pages are fetched a few at a time so a channel scan stays quick
// without hammering YouTube from one serverless invocation.
const COLLECTION_FETCH_CONCURRENCY = 5;
// A scan loads every recap watch page and YouTube throttles such bursts, so a
// single rejection is often transient. One short retry keeps false fetch
// errors out of the scan.
const COLLECTION_RETRY_DELAY_MS = 500;

const driveFolderViewUrl = (folderId) =>
  `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;

const driveFileUrl = (fileId) => `https://drive.google.com/file/d/${fileId}/view`;

const driveDownloadProbeUrl = (fileId) =>
  `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download`;

const browserHeaders = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "accept-language": "en-US,en;q=0.9",
};

const entityMap = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

function decodeEntities(text) {
  return text.replace(/&(?:amp|lt|gt|quot|#39);/g, (match) => entityMap[match] ?? match);
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

// Mirrors the /d/<id>/ shape that src/utils/linksCleaner.js relies on.
export function extractDriveFileId(link) {
  const match = /\/d\/([A-Za-z0-9_-]{20,40})(?:\/|$|\?)/.exec(link || "");
  return match ? match[1] : "";
}

export function parseOrdinal(name) {
  const match = /^\s*(\d{1,3})\s*(?:st|nd|rd|th)?\b/i.exec(name || "");
  return match ? Number(match[1]) : null;
}

function parseSequenceIndex(name) {
  const match = /\((\d{1,2})\)/.exec(name || "");
  return match ? Number(match[1]) : 1;
}

// Programme notes and group photos embed the recital date as DD.MM.YYYY.
function parseDottedDate(name) {
  const match = /(\d{1,2})\.(\d{2})\.(\d{4})/.exec(name || "");
  if (!match) return "";
  return `${match[1].padStart(2, "0")}.${match[2]}.${match[3]}`;
}

function toSlashDate(dottedDate) {
  return dottedDate ? dottedDate.replace(/\./g, "/") : "";
}

function ordinalTitle(ordinal) {
  const tens = ordinal % 100;
  const suffix =
    tens >= 11 && tens <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[ordinal % 10] || "th";
  return `${ordinal}${suffix} Performance`;
}

function stripExtension(name) {
  return decodeEntities(name).replace(/\.[A-Za-z0-9]{1,5}$/, "").trim();
}

async function fetchText(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${new URL(url).host} responded with ${response.status}`);
  return response.text();
}

export async function listDriveFolder(folderId) {
  const html = await fetchText(driveFolderViewUrl(folderId), { credentials: "omit" });
  const files = [];
  for (const chunk of html.split('<div class="flip-entry" id="entry-').slice(1)) {
    const id = /^([A-Za-z0-9_-]{20,40})"/.exec(chunk)?.[1];
    const name = /flip-entry-title">([^<]*)</.exec(chunk)?.[1];
    if (id && name) files.push({ id, name: decodeEntities(name) });
  }
  return files;
}

// Only needed for funny moments, whose filenames carry no date to sort by.
async function readLastModified(fileId) {
  try {
    const response = await fetch(driveDownloadProbeUrl(fileId), {
      method: "HEAD",
      credentials: "omit",
    });
    const stamp = response.headers.get("last-modified");
    const parsed = stamp ? Date.parse(stamp) : Number.NaN;
    return Number.isNaN(parsed) ? 0 : parsed;
  } catch {
    return 0;
  }
}

function collectLockups(node, results) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) collectLockups(item, results);
    return;
  }
  if (node.lockupViewModel?.contentId) {
    const texts = [];
    collectRenderedText(node.lockupViewModel.metadata, texts);
    if (texts.length) results.push({ videoId: node.lockupViewModel.contentId, headline: texts[0] });
  }
  for (const key of Object.keys(node)) collectLockups(node[key], results);
}

function collectRenderedText(node, texts) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) collectRenderedText(item, texts);
    return;
  }
  if (typeof node.content === "string") texts.push(node.content);
  if (typeof node.simpleText === "string") texts.push(node.simpleText);
  for (const key of Object.keys(node)) collectRenderedText(node[key], texts);
}

function toRecapVideo({ videoId, headline }) {
  if (!/Video Recap/i.test(headline)) return null;
  const ordinal = parseOrdinal(headline);
  if (!ordinal) return null;
  const date = /\((\d{1,2}\/\d{2}\/\d{4})\)/.exec(headline)?.[1] || "";
  return { ordinal, videoId, date };
}

/**
 * Read the channel's Videos tab once and return every upload in the order the
 * page lists it (newest first). Duplicate lockups for the same video are
 * collapsed, keeping the first occurrence.
 * @returns {Promise<{ videoId: string, headline: string }[]>}
 */
export async function listChannelVideos() {
  const handle = requireEnv("YOUTUBE_CHANNEL_HANDLE");
  const html = await fetchText(
    `https://www.youtube.com/@${encodeURIComponent(handle)}/videos`,
    { headers: browserHeaders },
  );
  const payload = /var ytInitialData = (\{.*?\});<\/script>/s.exec(html)?.[1];
  if (!payload) throw new Error("Could not locate the YouTube channel payload");
  const lockups = [];
  collectLockups(JSON.parse(payload), lockups);

  const seen = new Set();
  const videos = [];
  for (const entry of lockups) {
    if (seen.has(entry.videoId)) continue;
    seen.add(entry.videoId);
    videos.push(entry);
  }
  return videos;
}

/** Keep only recap-titled uploads, keyed by recital ordinal. */
export function selectRecapVideos(channelVideos) {
  const byOrdinal = new Map();
  for (const entry of channelVideos) {
    const recap = toRecapVideo(entry);
    // The tab is newest first, so the first upload seen for an ordinal wins.
    if (recap && !byOrdinal.has(recap.ordinal)) byOrdinal.set(recap.ordinal, recap);
  }
  return byOrdinal;
}

export async function listRecapVideos() {
  return selectRecapVideos(await listChannelVideos());
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry a rejected watch page once; only the final failure is recorded.
async function fetchDescriptionWithRetry(videoId) {
  try {
    return await fetchVideoDescription(videoId);
  } catch {
    await wait(COLLECTION_RETRY_DELAY_MS);
    return fetchVideoDescription(videoId);
  }
}

// A collection scan is per recap video: fetch its description, parse the
// timestamp lines, and remember per-video outcomes so a hard refresh can keep
// existing entries when a description could not be read.
async function scanCollection(videos) {
  const targets = [...videos.values()];
  const byVideo = [];
  const videosWithChapters = [];
  const videosWithoutChapters = [];
  const chapterFetchErrors = [];

  for (let index = 0; index < targets.length; index += COLLECTION_FETCH_CONCURRENCY) {
    const batch = targets.slice(index, index + COLLECTION_FETCH_CONCURRENCY);
    const descriptions = await Promise.allSettled(
      batch.map((video) => fetchDescriptionWithRetry(video.videoId)),
    );
    for (let offset = 0; offset < batch.length; offset += 1) {
      const video = batch[offset];
      const outcome = descriptions[offset];
      if (outcome.status === "rejected") {
        const message = outcome.reason?.message || "Description fetch failed";
        byVideo.push({ videoId: video.videoId, items: [], error: message });
        chapterFetchErrors.push({ videoId: video.videoId, message });
        continue;
      }
      const chapters = parseChapterDescription(outcome.value);
      const items = chapters.map((chapter) => ({
        videoId: video.videoId,
        title: chapter.title,
        // The start time lives inside the link, so the card opens the video at
        // the chapter without a separate timestamp field.
        link: buildTimestampedLink(video.videoId, chapter.startSeconds),
      }));
      byVideo.push({ videoId: video.videoId, items, error: null });
      if (items.length) videosWithChapters.push(video.videoId);
      else videosWithoutChapters.push(video.videoId);
    }
  }

  return {
    items: byVideo.flatMap((video) => video.items),
    byVideo,
    videosWithChapters,
    videosWithoutChapters,
    chapterFetchErrors,
  };
}

async function readCurrentContent() {
  const response = await fetch(process.env.CONTENT_API);
  if (!response.ok) throw new Error(`Gist responded with ${response.status}`);
  const content = await response.json();
  if (!content?.performances?.videos || !content?.gallery?.groupPhotos) {
    throw new Error("Gist content is missing the performances or gallery sections");
  }
  return content;
}

export async function writeGistContent(content) {
  const { GIST_ID, GITHUB_TOKEN } = process.env;
  if (!GIST_ID || !GITHUB_TOKEN) throw new Error("Server misconfiguration");
  const response = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      files: {
        "tonicist-contents.json": { content: JSON.stringify(content, null, 2) },
      },
    }),
  });
  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error(`GitHub rejected the gist update (${response.status}): ${details.slice(0, 300)}`);
  }
}

async function collectSources() {
  const [notesFolder, photosFolder, funnyFolder] = [
    requireEnv("DRIVE_PROGRAMME_NOTES_FOLDER_ID"),
    requireEnv("DRIVE_GROUP_PHOTOS_FOLDER_ID"),
    requireEnv("DRIVE_FUNNY_MOMENTS_FOLDER_ID"),
  ];
  const [notes, photos, funnyFiles, channelVideos] = await Promise.all([
    listDriveFolder(notesFolder),
    listDriveFolder(photosFolder),
    listDriveFolder(funnyFolder),
    listChannelVideos(),
  ]);
  const videos = selectRecapVideos(channelVideos);
  const [funnyDates, collection] = await Promise.all([
    Promise.all(funnyFiles.map((file) => readLastModified(file.id))),
    scanCollection(videos),
  ]);

  return {
    notes: notes
      .map((file) => ({
        ...file,
        ordinal: parseOrdinal(file.name),
        date: parseDottedDate(file.name),
      }))
      .filter((file) => file.ordinal),
    photos: photos
      .map((file) => ({
        ...file,
        ordinal: parseOrdinal(file.name),
        sequence: parseSequenceIndex(file.name),
        date: parseDottedDate(file.name),
      }))
      .filter((file) => file.ordinal),
    funny: funnyFiles.map((file, index) => ({ ...file, lastModified: funnyDates[index] })),
    videos,
    collection,
    ignored: [notes, photos].flat().filter((file) => !parseOrdinal(file.name)).map((file) => file.name),
  };
}

function buildPerformance(ordinal, sources) {
  const note = sources.notes.find((file) => file.ordinal === ordinal);
  const video = sources.videos.get(ordinal);
  return {
    videoId: video?.videoId || "",
    title: ordinalTitle(ordinal),
    date: video?.date || toSlashDate(note?.date),
    description: "",
    pdfPath: note ? driveFileUrl(note.id) : "",
  };
}

function buildGroupPhoto(photo) {
  return {
    img: driveFileUrl(photo.id),
    title: ordinalTitle(photo.ordinal),
    description: photo.date,
  };
}

function buildFunnyMoment(file) {
  return { img: driveFileUrl(file.id), title: stripExtension(file.name), description: "" };
}

// Descending recital order, so the newest performance ends up as the first record.
function comparePhotos(a, b) {
  return b.ordinal - a.ordinal || a.sequence - b.sequence;
}

// Appending at the front would otherwise leave a low ordinal above a high one.
function byOrdinalDesc(items) {
  return [...items].sort((a, b) => (parseOrdinal(b.title) || 0) - (parseOrdinal(a.title) || 0));
}

function collectKnownIds(content) {
  const ids = new Set();
  const add = (link) => {
    const id = extractDriveFileId(link);
    if (id) ids.add(id);
  };
  for (const video of content.performances.videos) add(video.pdfPath);
  for (const image of content.gallery.groupPhotos.images) add(image.img);
  for (const image of content.gallery.funnyMoments.images) add(image.img);
  return ids;
}

function collectKnownOrdinals(content) {
  return new Set(
    content.performances.videos
      .map((video) => parseOrdinal(video.title))
      .filter((ordinal) => ordinal),
  );
}

// The recap is what gives the card its thumbnail, so a programme note alone is not yet a performance.
function sortedSourceOrdinals(sources) {
  return [...sources.videos.keys()].sort((a, b) => b - a);
}

function pendingNotes(sources) {
  return sources.notes
    .filter((note) => !sources.videos.has(note.ordinal))
    .map((note) => note.name);
}

function collectionVideoId(entry) {
  if (typeof entry?.videoId === "string" && entry.videoId) return entry.videoId;
  return /[?&]v=([A-Za-z0-9_-]+)/.exec(entry?.link || "")?.[1] || "";
}

function collectionStartSeconds(entry) {
  const fromLink = /[?&]t=(\d+)s?(?:&|$)/.exec(entry?.link || "")?.[1];
  if (fromLink !== undefined) return Number(fromLink);
  return timestampToSeconds(entry?.timestamp) ?? 0;
}

// Identity for append-only dedup. Derived from the link so a hand-edited row
// still matches the entry a new scan would produce.
function collectionEntryKey(entry) {
  const videoId = collectionVideoId(entry);
  if (!videoId) return `title:${entry?.title || ""}`;
  return `${videoId}#${collectionStartSeconds(entry)}`;
}

// Rows written before the start time moved into the link still carry it as a
// field. Dropping it here means either refresh mode cleans them up.
function pruneCollectionTimes(items) {
  let pruned = 0;
  for (const entry of items) {
    if (!entry || typeof entry !== "object") continue;
    for (const field of ["timestamp", "length", "lengthSeconds"]) {
      if (Object.prototype.hasOwnProperty.call(entry, field)) {
        delete entry[field];
        pruned += 1;
      }
    }
  }
  return pruned;
}

function ensureCollection(content) {
  if (!content.collection || typeof content.collection !== "object" || Array.isArray(content.collection)) {
    content.collection = {};
  }
  if (!Array.isArray(content.collection.items)) content.collection.items = [];
  if (typeof content.collection.title !== "string") {
    content.collection.title = COLLECTION_TITLE;
  }
  return content.collection;
}

export function planHardRefresh(content, sources) {
  const next = structuredClone(content);
  const ordinals = sortedSourceOrdinals(sources);

  next.performances.videos = ordinals.map((ordinal) => buildPerformance(ordinal, sources));
  next.gallery.groupPhotos.images = [...sources.photos]
    .sort(comparePhotos)
    .map((photo) => buildGroupPhoto(photo));
  next.gallery.funnyMoments.images = [...sources.funny]
    .sort((a, b) => b.lastModified - a.lastModified)
    .map(buildFunnyMoment);

  // A failed description fetch must not wipe that video's existing entries.
  const collection = ensureCollection(next);
  const storedCollectionItems = collection.items;
  const prunedTimes = pruneCollectionTimes(storedCollectionItems);
  const existingByVideo = new Map();
  for (const entry of storedCollectionItems) {
    const videoId = collectionVideoId(entry);
    if (!videoId) continue;
    if (!existingByVideo.has(videoId)) existingByVideo.set(videoId, []);
    existingByVideo.get(videoId).push(entry);
  }
  const rebuiltCollection = [];
  let retainedCollection = 0;
  for (const video of sources.collection.byVideo) {
    if (video.error) {
      const kept = existingByVideo.get(video.videoId) || [];
      rebuiltCollection.push(...kept);
      retainedCollection += kept.length;
    } else {
      rebuiltCollection.push(...video.items);
    }
  }
  collection.items = rebuiltCollection;

  // A readable description that no longer lists a timestamp is a real removal,
  // unlike a failed fetch, so name the rows the rebuild dropped.
  const keptCollectionKeys = new Set(rebuiltCollection.map(collectionEntryKey));
  const retainedVideoIds = new Set(
    sources.collection.byVideo
      .filter((video) => video.error)
      .map((video) => video.videoId),
  );
  const removedCollection = storedCollectionItems
    .filter((entry) => {
      const videoId = collectionVideoId(entry);
      if (videoId && retainedVideoIds.has(videoId)) return false;
      return !keptCollectionKeys.has(collectionEntryKey(entry));
    })
    .map((entry) => {
      const title = entry?.title || "(untitled)";
      const videoId = collectionVideoId(entry);
      return videoId ? `${title} (${videoId})` : title;
    });

  // Stored links may carry a ?usp= suffix, so identity is the file id rather than the raw URL.
  const entryKey = (entry) => extractDriveFileId(entry.img) || entry.img;
  const pruned = (before, after) => {
    const kept = new Set(after.map(entryKey));
    return before.filter((entry) => !kept.has(entryKey(entry))).map((entry) => entry.title);
  };

  return {
    next,
    summary: {
      mode: "hard",
      performances: next.performances.videos.length,
      groupPhotos: next.gallery.groupPhotos.images.length,
      funnyMoments: next.gallery.funnyMoments.images.length,
      removedPerformances: content.performances.videos
        .filter((video) => !ordinals.includes(parseOrdinal(video.title)))
        .map((video) => video.title),
      removedCollection,
      removedGroupPhotos: pruned(
        content.gallery.groupPhotos.images,
        next.gallery.groupPhotos.images,
      ),
      removedFunnyMoments: pruned(
        content.gallery.funnyMoments.images,
        next.gallery.funnyMoments.images,
      ),
      collection: {
        total: collection.items.length,
        retained: retainedCollection,
        prunedTimes,
        videosWithChapters: sources.collection.videosWithChapters.length,
        videosWithoutChapters: sources.collection.videosWithoutChapters.length,
        fetchErrors: sources.collection.chapterFetchErrors,
      },
      pendingNotes: pendingNotes(sources),
      ignoredFiles: sources.ignored,
    },
  };
}

export function planSoftRefresh(content, sources) {
  const next = structuredClone(content);
  const knownIds = collectKnownIds(content);
  const knownOrdinals = collectKnownOrdinals(content);

  // A recap video alone is enough to list a performance; its programme note may arrive later.
  const newOrdinals = sortedSourceOrdinals(sources).filter(
    (ordinal) => !knownOrdinals.has(ordinal),
  );
  const newPerformances = newOrdinals.map((ordinal) => buildPerformance(ordinal, sources));

  const newPhotos = [...sources.photos]
    .sort(comparePhotos)
    .filter((photo) => !knownIds.has(photo.id))
    .map(buildGroupPhoto);

  const newFunny = [...sources.funny]
    .sort((a, b) => b.lastModified - a.lastModified)
    .filter((file) => !knownIds.has(file.id))
    .map(buildFunnyMoment);

  next.performances.videos = byOrdinalDesc([...newPerformances, ...next.performances.videos]);
  next.gallery.groupPhotos.images = byOrdinalDesc([
    ...newPhotos,
    ...next.gallery.groupPhotos.images,
  ]);
  next.gallery.funnyMoments.images = [
    ...newFunny,
    ...next.gallery.funnyMoments.images,
  ];

  // Append only: a chapter already in the Gist is never edited or removed, so
  // changing a timestamp in a description adds a second entry until a hard
  // refresh rebuilds the list. Rows are only regrouped so the list keeps the
  // "newest video first, timestamp ascending" order.
  const collection = ensureCollection(next);
  const knownCollectionKeys = new Set(collection.items.map(collectionEntryKey));
  const newCollection = [];
  for (const entry of sources.collection.items) {
    const key = collectionEntryKey(entry);
    if (knownCollectionKeys.has(key)) continue;
    knownCollectionKeys.add(key);
    newCollection.push(entry);
  }

  const groupByVideo = (entries) => {
    const grouped = new Map();
    for (const entry of entries) {
      const videoId = collectionVideoId(entry);
      if (!grouped.has(videoId)) grouped.set(videoId, []);
      grouped.get(videoId).push(entry);
    }
    return grouped;
  };
  const existingByVideo = groupByVideo(collection.items);
  const additionsByVideo = groupByVideo(newCollection);
  const mergedItems = [];
  const placedVideos = new Set();
  for (const video of sources.collection.byVideo) {
    if (placedVideos.has(video.videoId)) continue;
    placedVideos.add(video.videoId);
    const group = [
      ...(existingByVideo.get(video.videoId) || []),
      ...(additionsByVideo.get(video.videoId) || []),
    ].sort((a, b) => collectionStartSeconds(a) - collectionStartSeconds(b));
    mergedItems.push(...group);
  }
  // Videos no longer on the channel's first page are older, so they keep their
  // stored order after the scanned groups.
  for (const [videoId, group] of existingByVideo) {
    if (placedVideos.has(videoId)) continue;
    placedVideos.add(videoId);
    mergedItems.push(...group);
  }
  collection.items = mergedItems;
  const prunedTimes = pruneCollectionTimes(mergedItems);

  // A Drive file that is absent from the gist but whose ordinal is already listed means the
  // stored link points somewhere else, which only a hard refresh is allowed to rewrite.
  const staleLinks = sources.notes
    .filter((note) => knownOrdinals.has(note.ordinal) && !knownIds.has(note.id))
    .map((note) => `${ordinalTitle(note.ordinal)} programme note is not the stored link`);

  return {
    next,
    summary: {
      mode: "soft",
      performancesAdded: newPerformances.map((video) => video.title),
      groupPhotosAdded: newPhotos.length,
      funnyMomentsAdded: newFunny.length,
      collection: {
        added: newCollection.length,
        total: collection.items.length,
        prunedTimes,
        videosWithChapters: sources.collection.videosWithChapters.length,
        videosWithoutChapters: sources.collection.videosWithoutChapters.length,
        fetchErrors: sources.collection.chapterFetchErrors,
      },
      staleLinks,
      pendingNotes: pendingNotes(sources),
      ignoredFiles: sources.ignored,
    },
  };
}

export async function runGistRefresh(mode) {
  const sources = await collectSources();
  const content = await readCurrentContent();
  const { next, summary } =
    mode === "hard" ? planHardRefresh(content, sources) : planSoftRefresh(content, sources);

  const unchanged =
    mode === "soft" &&
    !summary.performancesAdded.length &&
    !summary.groupPhotosAdded &&
    !summary.funnyMomentsAdded.length &&
    !summary.collection.added &&
    !summary.collection.prunedTimes;

  if (!unchanged) await writeGistContent(next);

  return { ...summary, gistWritten: !unchanged };
}
