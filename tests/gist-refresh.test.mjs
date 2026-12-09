import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import process from "node:process";
import { createServer as createHttpServer } from "node:http";
import { createServer as createViteServer } from "vite";
import { listChannelVideos } from "../gist-refresh-core.mjs";

const id = (label) => label.padEnd(33, "x").slice(0, 33);

const folders = {
  notes: "notes-folder",
  photos: "photos-folder",
  funny: "funny-folder",
};

const driveFolders = {
  [folders.notes]: [
    [id("note17"), "17th Programme Note 30.05.2026.pdf"],
    [id("note16"), "16th programme note 26.04.2026.pdf"],
    [id("note15"), "15th programme note 29.03.2026.pdf"],
    [id("note18"), "18th programme note 28.06.2026.pdf"],
    // A note whose recap has not been uploaded yet must not create a performance.
    [id("note19"), "19th programme note 30.07.2026.pdf"],
    [id("readme"), "readme.txt"],
  ],
  [folders.photos]: [
    [id("photo17a"), "17th group photo (1) 30.05.2026.jpg"],
    [id("photo17b"), "17th group photo (2) 30.05.2026.jpg"],
    [id("photo18"), "18th group photo 28.06.2026.JPG"],
  ],
  [folders.funny]: [
    [id("funnyOld"), "Chaoticlem.PNG"],
    [id("funnyNew"), "I love scales.PNG"],
  ],
};

// Published dates come from the video title and outrank the filename date.
const recaps = [
  ["vid18", "18th Piano Performance Video Recap (28/06/2026) - Tonicist Association"],
  ["vid17", "17th Piano Performance Video Recap (30/05/2026) - Tonicist Association"],
  ["vid16", "16th Vienna Piano Performance Video Recap (26/04/2026) - Tonicist Association"],
  ["vid15", "15th Piano Performance Video Recap (29/03/2026) - Tonicist Association"],
  ["vid14", "14th Piano Performance Video Recap (27/02/2026) - Tonicist Association"],
  ["vidJunk", "How to enable original sound in Zoom Meeting"],
];

const funnyStamps = {
  [id("funnyOld")]: "Mon, 01 Jun 2026 10:00:00 GMT",
  [id("funnyNew")]: "Wed, 15 Jul 2026 10:00:00 GMT",
};

const storedContent = {
  announcements: { title: "News", message: "Hello", active: true },
  home: { title: "Home", subtitle: "Sub", backgroundImagePath: "" },
  events: { title: "Events", googleCalendarUrl: "", timerText: "", timerGoal: "" },
  performances: {
    title: "Performances",
    videos: [
      {
        videoId: "",
        title: "19th Performance",
        date: "30.07.2026",
        description: "",
        pdfPath: `https://drive.google.com/file/d/${id("note19")}/view?usp=drive_link`,
      },
      {
        videoId: "vid17",
        title: "17th Performance",
        date: "30/05/2026",
        description: "",
        pdfPath: `https://drive.google.com/file/d/${id("note17")}/view?usp=drivesdk`,
      },
      {
        videoId: "vid16",
        title: "16th Performance",
        date: "26/04/2026",
        description: "",
        pdfPath: `https://drive.google.com/file/d/${id("badlink")}/view?usp=sharing`,
      },
      {
        videoId: "vid15",
        title: "15th Performance",
        date: "29/03/2025",
        description: "",
        pdfPath: `https://drive.google.com/file/d/${id("note15")}/view?usp=sharing`,
      },
    ],
  },
  resources: { title: "Resources", items: [{ textHeader: "Testing", textContent: "x", pdfPath: "" }] },
  gallery: {
    groupPhotos: {
      title: "Group Photos",
      images: [
        {
          img: `https://drive.google.com/file/d/${id("photo17b")}/view?usp=drivesdk`,
          title: "17th Performance",
          description: "30.05.2026",
        },
      ],
    },
    funnyMoments: {
      title: "Funny Moments",
      images: [{ img: "https://image2url.com/r2/default/legacy.png", title: "Legacy Title", description: "" }],
    },
  },
  faqs: { title: "FAQs", items: [{ question: "Q", answer: "A" }] },
  about: { title: "About", description: "Story", staff: [{ name: "N", role: "Founder", img: "", description: "" }] },
};

// The collection tests swap these fixtures per test; the legacy refresh tests
// start from the untouched stored content with no video descriptions.
let upstreamContent = storedContent;
let channelEntries = recaps;
let descriptionByVideo = {};
let failingDescriptionVideos = new Set();
let unreadableDescriptionVideos = new Set();
let watchRequests = [];

function watchPageHtml(description) {
  const videoDetails = { videoId: "fixture", shortDescription: description };
  const playerResponse = { videoDetails };
  return `<html><body><script>var ytInitialPlayerResponse = ${JSON.stringify(
    playerResponse,
  )};</script></body></html>`;
}

function resetCollectionFixtures() {
  upstreamContent = structuredClone(storedContent);
  channelEntries = recaps;
  descriptionByVideo = {};
  failingDescriptionVideos = new Set();
  unreadableDescriptionVideos = new Set();
  watchRequests = [];
}

// Shared starting point for the collection tests: two hand-written rows (one
// without a videoId) plus descriptions whose chapters a scan can re-derive.
function seedCollectionStore() {
  upstreamContent.collection = {
    items: [
      { title: "Old Piece", timestamp: "0:10", link: "https://www.youtube.com/watch?v=vidOld&t=10s" },
      { title: "Debussy - Clair de Lune", timestamp: "0:30", link: "https://www.youtube.com/watch?v=vid17&t=30s" },
    ],
  };
  descriptionByVideo = {
    vid18: [
      "Intro",
      "0:00  Programme Note",
      "0:12  Andrea Vanzo - Valzer D'inverno: Live at the 18th Recital",
      "1:05  Chopin - Nocturne Op.9 No.2",
      "2:30  Programme Notes",
      "3:00  Group Screenshot",
    ].join("\n"),
    vid17: "0:30  Debussy - Clair de Lune\n1:45  Schubert - Impromptu Op.90 No.3",
    vid16: "Performer introductions only — no timestamps yet",
  };
}

function lockupPayload() {
  return {
    contents: channelEntries.map(([videoId, headline]) => ({
      lockupViewModel: {
        contentId: videoId,
        metadata: {
          lockupMetadataViewModel: {
            metadata: { contentMetadataViewModel: { rows: [{ text: { content: headline } }] } },
          },
        },
      },
    })),
  };
}

function driveFolderHtml(files) {
  return files
    .map(
      ([fileId, name]) =>
        `<div class="flip-entry" id="entry-${fileId}" tabindex="0"><div class="flip-entry-info">` +
        `<a href="https://drive.google.com/file/d/${fileId}/view?usp=drive_web">` +
        `<div class="flip-entry-title">${name}</div></a></div></div>`,
    )
    .join("");
}

let vite;
let baseUrl;
let upstream;
let gistPatchBodies = [];
const originalFetch = globalThis.fetch;

before(async () => {
  upstream = createHttpServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(upstreamContent));
  });
  await new Promise((resolve) => upstream.listen(0, "127.0.0.1", resolve));

  process.env.CONTENT_API = `http://127.0.0.1:${upstream.address().port}/content`;
  process.env.ADMIN_PASSWORD = "test-password";
  process.env.GIST_ID = "gist-id";
  process.env.GITHUB_TOKEN = "token";
  process.env.DRIVE_PROGRAMME_NOTES_FOLDER_ID = folders.notes;
  process.env.DRIVE_GROUP_PHOTOS_FOLDER_ID = folders.photos;
  process.env.DRIVE_FUNNY_MOMENTS_FOLDER_ID = folders.funny;
  process.env.YOUTUBE_CHANNEL_HANDLE = "TonicistAssociation";

  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes("embeddedfolderview")) {
      const folderId = new URL(target).searchParams.get("id");
      const files = driveFolders[folderId] || [];
      return new Response(driveFolderHtml(files), { status: 200 });
    }
    if (target.includes("youtube.com/watch")) {
      const videoId = new URL(target).searchParams.get("v");
      watchRequests.push(videoId);
      if (failingDescriptionVideos.has(videoId)) {
        return new Response("watch page unavailable", { status: 500 });
      }
      if (unreadableDescriptionVideos.has(videoId)) {
        // A consent/bot page: HTTP 200, but no player payload to read.
        return new Response("<html><body>Before you continue to YouTube</body></html>", {
          status: 200,
        });
      }
      return new Response(watchPageHtml(descriptionByVideo[videoId] ?? ""), { status: 200 });
    }
    if (target.includes("youtube.com")) {
      return new Response(`var ytInitialData = ${JSON.stringify(lockupPayload())};</script>`, { status: 200 });
    }
    if (target.includes("drive.usercontent.google.com")) {
      const fileId = new URL(target).searchParams.get("id");
      return new Response(null, { status: 200, headers: { "last-modified": funnyStamps[fileId] || "" } });
    }
    if (target.includes("api.github.com/gists")) {
      const patch = JSON.parse(options.body);
      gistPatchBodies.push(patch);
      // Persist the write so a following refresh reads what the last one saved.
      upstreamContent = JSON.parse(patch.files["tonicist-contents.json"].content);
      return new Response("{}", { status: 200 });
    }
    return originalFetch(url, options);
  };

  vite = await createViteServer({
    configFile: "vite.config.js",
    logLevel: "silent",
    server: { host: "127.0.0.1", port: 0 },
  });
  await vite.listen();
  baseUrl = `http://127.0.0.1:${vite.httpServer.address().port}`;
});

after(async () => {
  globalThis.fetch = originalFetch;
  if (vite) await vite.close();
  if (upstream) await new Promise((resolve) => upstream.close(resolve));
});

function post(route, body) {
  return fetch(`${baseUrl}/api/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function sentContent() {
  return JSON.parse(gistPatchBodies[gistPatchBodies.length - 1].files["tonicist-contents.json"].content);
}

test("refresh endpoints require the admin password", async () => {
  for (const route of ["soft-refresh", "hard-refresh"]) {
    assert.equal((await fetch(`${baseUrl}/api/${route}`)).status, 405);
    const rejected = await post(route, { password: "wrong" });
    assert.equal(rejected.status, 401);
    assert.deepEqual(await rejected.json(), { error: "Unauthorized Access" });
  }
});

test("soft refresh only appends and never rewrites stored links", async () => {
  gistPatchBodies = [];
  const response = await post("soft-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.deepEqual(result.performancesAdded, ["18th Performance", "14th Performance"]);
  assert.equal(result.groupPhotosAdded, 2);
  assert.equal(result.funnyMomentsAdded, 2);
  assert.deepEqual(result.ignoredFiles, ["readme.txt"]);
  assert.deepEqual(result.pendingNotes, ["19th programme note 30.07.2026.pdf"]);
  assert.deepEqual(result.staleLinks, [
    "16th Performance programme note is not the stored link",
  ]);
  assert.equal(result.gistWritten, true);

  const content = sentContent();
  assert.deepEqual(
    content.performances.videos.map((video) => video.title),
    [
      "19th Performance",
      "18th Performance",
      "17th Performance",
      "16th Performance",
      "15th Performance",
      "14th Performance",
    ],
  );

  const newest = content.performances.videos[1];
  assert.equal(newest.videoId, "vid18");
  assert.equal(newest.date, "28/06/2026");
  assert.equal(newest.pdfPath, `https://drive.google.com/file/d/${id("note18")}/view`);

  // Append only: the mistyped 16th link survives until a hard refresh replaces it,
  // and so does the recap-less 19th even though a refresh would never create it.
  assert.match(content.performances.videos[3].pdfPath, /badlink/);
  assert.equal(content.performances.videos[3].date, "26/04/2026");
  assert.equal(content.performances.videos[0].videoId, "");

  const fourteenth = content.performances.videos[5];
  assert.equal(fourteenth.videoId, "vid14");
  assert.equal(fourteenth.pdfPath, "");

  assert.deepEqual(
    content.gallery.groupPhotos.images.map((image) => image.title),
    ["18th Performance", "17th Performance", "17th Performance"],
  );
  assert.equal(content.gallery.funnyMoments.images[2].title, "Legacy Title");

  assert.equal(content.faqs.items[0].question, "Q");
  assert.equal(content.about.staff[0].role, "Founder");
  assert.equal(content.faqs.title, "FAQs");
});

test("hard refresh rebuilds the three sections and prunes stale records", async () => {
  gistPatchBodies = [];
  const response = await post("hard-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.performances, 5);
  assert.equal(result.groupPhotos, 3);
  assert.equal(result.funnyMoments, 2);
  assert.deepEqual(result.removedPerformances, ["19th Performance"]);
  assert.deepEqual(result.pendingNotes, ["19th programme note 30.07.2026.pdf"]);
  assert.deepEqual(result.removedGroupPhotos, []);
  assert.deepEqual(result.removedFunnyMoments, ["Legacy Title"]);
  assert.deepEqual(result.ignoredFiles, ["readme.txt"]);

  const content = sentContent();
  assert.deepEqual(
    content.performances.videos.map((video) => video.title),
    ["18th", "17th", "16th", "15th", "14th"].map((n) => `${n} Performance`),
  );

  // Every card needs a thumbnail, so no rebuilt row may lack a video.
  assert.ok(content.performances.videos.every((video) => video.videoId));

  const sixteenth = content.performances.videos[2];
  assert.equal(sixteenth.pdfPath, `https://drive.google.com/file/d/${id("note16")}/view`);
  assert.equal(sixteenth.videoId, "vid16");
  assert.equal(sixteenth.date, "26/04/2026");

  // The recap's published date outranks the stale year stored in the Gist.
  assert.equal(content.performances.videos[3].date, "29/03/2026");

  const fourteenth = content.performances.videos[4];
  assert.equal(fourteenth.pdfPath, "");
  assert.equal(fourteenth.videoId, "vid14");

  assert.deepEqual(
    content.gallery.groupPhotos.images.map((image) => [image.title, image.description]),
    [
      ["18th Performance", "28.06.2026"],
      ["17th Performance", "30.05.2026"],
      ["17th Performance", "30.05.2026"],
    ],
  );

  const funny = content.gallery.funnyMoments.images;
  assert.deepEqual(funny.map((image) => image.title), ["I love scales", "Chaoticlem"]);
  assert.equal(funny[0].img, `https://drive.google.com/file/d/${id("funnyNew")}/view`);

  assert.equal(content.faqs.items[0].answer, "A");
  assert.equal(content.home.title, "Home");
  assert.equal(content.resources.items[0].textHeader, "Testing");
});

test("soft refresh creates the collection and appends only new timestamped entries", async () => {
  resetCollectionFixtures();
  // A hand-written row without videoId must be recognised by its link, and old
  // rows for videos that have dropped off the channel page must survive.
  seedCollectionStore();

  gistPatchBodies = [];
  const response = await post("soft-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.success, true);

  assert.deepEqual(result.collection, {
    added: 3,
    total: 5,
    prunedTimes: 2,
    videosWithChapters: 2,
    videosWithoutChapters: 3,
    fetchErrors: [],
  });
  assert.equal(result.gistWritten, true);

  const collection = sentContent().collection;
  assert.equal(collection.title, "Collection");
  assert.deepEqual(
    collection.items.map((item) => item.title),
    [
      "Andrea Vanzo - Valzer D'inverno: Live at the 18th Recital",
      "Chopin - Nocturne Op.9 No.2",
      "Debussy - Clair de Lune",
      "Schubert - Impromptu Op.90 No.3",
      "Old Piece",
    ],
  );
  // The start time lives in the link, so the row carries nothing but the title,
  // the video it belongs to, and the deep link itself.
  assert.deepEqual(
    collection.items.map((item) => item.link),
    [
      "https://www.youtube.com/watch?v=vid18&t=12s",
      "https://www.youtube.com/watch?v=vid18&t=65s",
      "https://www.youtube.com/watch?v=vid17&t=30s",
      "https://www.youtube.com/watch?v=vid17&t=105s",
      "https://www.youtube.com/watch?v=vidOld&t=10s",
    ],
  );
  // Scanned rows also carry the video id they came from; a stored row is kept
  // byte-for-byte apart from the dropped start time, so it has no videoId.
  assert.deepEqual(
    collection.items.map((item) => Object.keys(item).sort()),
    [
      ["link", "title", "videoId"],
      ["link", "title", "videoId"],
      ["link", "title"],
      ["link", "title", "videoId"],
      ["link", "title"],
    ],
  );
  assert.ok(
    collection.items.every((item) => !("timestamp" in item) && !("length" in item)),
    "no row may keep a stored timestamp or length",
  );

  // The legacy row keeps its title and link, loses its stored start time, and is
  // not duplicated by the chapter the scan re-derived from the same moment.
  assert.equal(
    collection.items.filter((item) => item.link === "https://www.youtube.com/watch?v=vid17&t=30s")
      .length,
    1,
  );

  // Production extras never become pieces, and non-recap uploads are not scanned.
  assert.ok(collection.items.every((item) => !/programme|screenshot/i.test(item.title)));
  assert.equal(watchRequests.filter((videoId) => videoId === "vidJunk").length, 0);
});

test("a soft refresh with nothing new does not write again", async () => {
  // Self-contained: the first scan brings every section up to date, the second
  // must find nothing new. This must not depend on the previous test's write.
  resetCollectionFixtures();
  seedCollectionStore();
  gistPatchBodies = [];

  const baseline = await post("soft-refresh", { password: "test-password" });
  assert.equal(baseline.status, 200);
  const baselineResult = await baseline.json();
  assert.equal(baselineResult.collection.total, 5);
  assert.equal(baselineResult.gistWritten, true);
  assert.equal(gistPatchBodies.length, 1);

  const response = await post("soft-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.equal(result.collection.added, 0);
  assert.equal(result.collection.prunedTimes, 0);
  assert.equal(result.collection.total, 5);
  assert.deepEqual(result.performancesAdded, []);
  assert.equal(result.groupPhotosAdded, 0);
  assert.equal(result.funnyMomentsAdded, 0);
  assert.equal(result.gistWritten, false);
  assert.equal(gistPatchBodies.length, 1);
});

test("soft refresh writes when collection additions are the only change", async () => {
  resetCollectionFixtures();
  descriptionByVideo = {
    vid18: "0:12  Andrea Vanzo - Valzer D'inverno\n1:05  Chopin - Nocturne Op.9 No.2",
    vid17: "0:30  Debussy - Clair de Lune\n1:45  Schubert - Impromptu Op.90 No.3",
  };
  // Normalise the Drive-derived sections so the collection is the only moving part.
  const hardResponse = await post("hard-refresh", { password: "test-password" });
  assert.equal(hardResponse.status, 200);
  const normalized = sentContent().collection.items;
  assert.equal(normalized.length, 4);

  descriptionByVideo.vid18 += "\n4:20  Liszt - Un Sospiro";
  gistPatchBodies = [];

  const response = await post("soft-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.deepEqual(result.performancesAdded, []);
  assert.equal(result.groupPhotosAdded, 0);
  assert.equal(result.funnyMomentsAdded, 0);
  assert.equal(result.collection.added, 1);
  assert.equal(result.collection.total, 5);
  assert.equal(result.gistWritten, true);

  const items = sentContent().collection.items;
  assert.deepEqual(items[0], normalized[0]);
  assert.deepEqual(items[1], normalized[1]);
  assert.equal(items[2].title, "Liszt - Un Sospiro");
  assert.equal(items[2].link, "https://www.youtube.com/watch?v=vid18&t=260s");
  assert.deepEqual(items[3], normalized[2]);
  assert.deepEqual(items[4], normalized[3]);
  // The append-only rule still wins: a stored row is never rewritten because a
  // later chapter would now sit closer to it.
  assert.equal(result.collection.prunedTimes, 0);
});

test("soft refresh drops stored start times and keeps the row otherwise", async () => {
  resetCollectionFixtures();
  seedCollectionStore();
  // A hand-set length on a stored row is legacy data too.
  upstreamContent.collection.items[1].length = "7:77";

  gistPatchBodies = [];
  const first = await post("soft-refresh", { password: "test-password" });
  assert.equal(first.status, 200);
  const firstResult = await first.json();
  assert.equal(firstResult.collection.added, 3);
  // Both seeded rows carry a timestamp and one carries a length.
  assert.equal(firstResult.collection.prunedTimes, 3);
  assert.equal(firstResult.gistWritten, true);

  const storedItem = (content) =>
    content.collection.items.find(
      (item) => item.link === "https://www.youtube.com/watch?v=vid17&t=30s",
    );
  // The link is what opens the video at 0:30, so the title and link survive and
  // only the redundant timing fields go.
  assert.deepEqual(storedItem(sentContent()), {
    title: "Debussy - Clair de Lune",
    link: "https://www.youtube.com/watch?v=vid17&t=30s",
  });

  // Nothing is left to prune, so the next scan writes nothing at all.
  gistPatchBodies = [];
  const second = await post("soft-refresh", { password: "test-password" });
  assert.equal(second.status, 200);
  const secondResult = await second.json();
  assert.equal(secondResult.collection.added, 0);
  assert.equal(secondResult.collection.prunedTimes, 0);
  assert.equal(secondResult.gistWritten, false);
  assert.equal(gistPatchBodies.length, 0);
});

test("hard refresh rebuilds the collection and retains rows whose description failed", async () => {
  resetCollectionFixtures();
  upstreamContent.collection = {
    title: "Our Pieces",
    items: [
      { videoId: "vid18", title: "Stale title", timestamp: "9:59", link: "https://www.youtube.com/watch?v=vid18&t=599s" },
      { videoId: "vid16", title: "Retained One", timestamp: "0:20", link: "https://www.youtube.com/watch?v=vid16&t=20s" },
      { videoId: "vid16", title: "Retained Two", timestamp: "1:00", link: "https://www.youtube.com/watch?v=vid16&t=60s" },
    ],
  };
  descriptionByVideo = {
    vid18: "0:00  Programme Note\n0:12  Andrea Vanzo - Valzer D'inverno\n3:00  Group Screenshot",
    vid17: "0:30  Debussy - Clair de Lune\n1:45  Schubert - Impromptu Op.90 No.3",
    // A non-recap upload may carry timestamps; it must never reach the collection.
    vidJunk: "0:05  Zoom settings walkthrough",
  };
  failingDescriptionVideos = new Set(["vid16"]);

  gistPatchBodies = [];
  const response = await post("hard-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.deepEqual(result.collection, {
    total: 5,
    retained: 2,
    prunedTimes: 3,
    videosWithChapters: 2,
    videosWithoutChapters: 2,
    fetchErrors: [{ videoId: "vid16", message: "YouTube responded with 500" }],
  });

  const collection = sentContent().collection;
  assert.equal(collection.title, "Our Pieces");
  assert.deepEqual(
    collection.items.map((item) => item.title),
    [
      "Andrea Vanzo - Valzer D'inverno",
      "Debussy - Clair de Lune",
      "Schubert - Impromptu Op.90 No.3",
      "Retained One",
      "Retained Two",
    ],
  );

  // The stale row for a video that answered is replaced by the rebuilt entries,
  // whose only timing information is the timestamped link.
  assert.equal(collection.items[0].link, "https://www.youtube.com/watch?v=vid18&t=12s");
  assert.ok(collection.items.every((item) => item.title !== "Stale title"));
  // Rows whose video description failed survive, with the legacy timing fields
  // dropped but title, video id and link untouched.
  assert.deepEqual(collection.items[3], {
    videoId: "vid16",
    title: "Retained One",
    link: "https://www.youtube.com/watch?v=vid16&t=20s",
  });
  assert.deepEqual(collection.items[4], {
    videoId: "vid16",
    title: "Retained Two",
    link: "https://www.youtube.com/watch?v=vid16&t=60s",
  });
  assert.ok(collection.items.every((item) => !/programme|screenshot|zoom/i.test(item.title)));
  assert.equal(watchRequests.filter((videoId) => videoId === "vidJunk").length, 0);
});

test("hard refresh retains rows when a watch page loads without player details", async () => {
  resetCollectionFixtures();
  upstreamContent.collection = {
    title: "Our Pieces",
    items: [
      { videoId: "vid16", title: "Kept One", timestamp: "0:20", link: "https://www.youtube.com/watch?v=vid16&t=20s" },
      { videoId: "vid16", title: "Kept Two", timestamp: "1:00", link: "https://www.youtube.com/watch?v=vid16&t=60s" },
    ],
  };
  descriptionByVideo = {
    vid18: "0:12  Andrea Vanzo - Valzer D'inverno\n1:05  Chopin - Nocturne Op.9 No.2",
    vid17: "0:30  Debussy - Clair de Lune",
  };
  // HTTP 200 but no ytInitialPlayerResponse: the description is unknown, not empty.
  unreadableDescriptionVideos = new Set(["vid16"]);

  gistPatchBodies = [];
  const response = await post("hard-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.deepEqual(result.collection, {
    total: 5,
    retained: 2,
    prunedTimes: 2,
    videosWithChapters: 2,
    videosWithoutChapters: 2,
    fetchErrors: [
      { videoId: "vid16", message: "YouTube watch page did not expose video details" },
    ],
  });
  assert.equal(result.gistWritten, true);
  assert.equal(gistPatchBodies.length, 1);

  const collection = sentContent().collection;
  assert.equal(collection.title, "Our Pieces");
  assert.deepEqual(
    collection.items.map((item) => item.title),
    [
      "Andrea Vanzo - Valzer D'inverno",
      "Chopin - Nocturne Op.9 No.2",
      "Debussy - Clair de Lune",
      "Kept One",
      "Kept Two",
    ],
  );
  // The unreadable video's stored rows survive, minus the legacy timing fields.
  assert.deepEqual(collection.items[3], {
    videoId: "vid16",
    title: "Kept One",
    link: "https://www.youtube.com/watch?v=vid16&t=20s",
  });
  assert.deepEqual(collection.items[4], {
    videoId: "vid16",
    title: "Kept Two",
    link: "https://www.youtube.com/watch?v=vid16&t=60s",
  });
  // The failed read is retried once before it is reported.
  assert.equal(watchRequests.filter((videoId) => videoId === "vid16").length, 2);
});

test("hard refresh drops stored rows when a readable description has no chapters", async () => {
  resetCollectionFixtures();
  upstreamContent.collection = {
    title: "Collection",
    items: [
      {
        videoId: "vid18",
        title: "Removed Nocturne",
        timestamp: "1:05",
        link: "https://www.youtube.com/watch?v=vid18&t=65s",
      },
      {
        videoId: "vid17",
        title: "Debussy - Clair de Lune",
        timestamp: "0:30",
        link: "https://www.youtube.com/watch?v=vid17&t=30s",
      },
    ],
  };
  // vid18 reads fine but lists no timestamps: a real removal, unlike a fetch error.
  descriptionByVideo = {
    vid18: "Performer introductions only — no timestamps yet",
    vid17: "0:30  Debussy - Clair de Lune\n1:45  Schubert - Impromptu Op.90 No.3",
  };

  gistPatchBodies = [];
  const response = await post("hard-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.deepEqual(result.removedCollection, ["Removed Nocturne (vid18)"]);
  assert.equal(result.collection.total, 2);
  assert.equal(result.collection.retained, 0);
  assert.deepEqual(result.collection.fetchErrors, []);

  const collection = sentContent().collection;
  assert.equal(collection.title, "Collection");
  assert.deepEqual(
    collection.items.map((item) => item.title),
    ["Debussy - Clair de Lune", "Schubert - Impromptu Op.90 No.3"],
  );
});

test("soft refresh keeps a failed video's stored rows and reports the error", async () => {
  resetCollectionFixtures();
  upstreamContent.collection = {
    title: "Collection",
    items: [
      {
        videoId: "vid16",
        title: "Kept During Failure",
        timestamp: "0:45",
        link: "https://www.youtube.com/watch?v=vid16&t=45s",
      },
    ],
  };
  failingDescriptionVideos = new Set(["vid16"]);

  gistPatchBodies = [];
  const response = await post("soft-refresh", { password: "test-password" });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.equal(result.collection.added, 0);
  assert.equal(result.collection.total, 1);
  assert.deepEqual(result.collection.fetchErrors, [
    { videoId: "vid16", message: "YouTube responded with 500" },
  ]);

  // A failed read must never drop the rows already stored for that video.
  assert.equal(gistPatchBodies.length, 1);
  assert.equal(result.collection.prunedTimes, 1);
  assert.deepEqual(sentContent().collection.items, [
    {
      videoId: "vid16",
      title: "Kept During Failure",
      link: "https://www.youtube.com/watch?v=vid16&t=45s",
    },
  ]);
});

test("listChannelVideos returns each duplicate lockup once", async () => {
  resetCollectionFixtures();
  const duplicate = recaps[0];
  channelEntries = [...recaps, duplicate, duplicate];

  const videos = await listChannelVideos();
  assert.deepEqual(
    videos.map((video) => video.videoId),
    recaps.map(([videoId]) => videoId),
  );
});
