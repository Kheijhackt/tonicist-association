import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import process from "node:process";
import { createServer as createHttpServer } from "node:http";
import { createServer as createViteServer } from "vite";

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

function lockupPayload() {
  return {
    contents: recaps.map(([videoId, headline]) => ({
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
    res.end(JSON.stringify(storedContent));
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
    if (target.includes("youtube.com")) {
      return new Response(`var ytInitialData = ${JSON.stringify(lockupPayload())};</script>`, { status: 200 });
    }
    if (target.includes("drive.usercontent.google.com")) {
      const fileId = new URL(target).searchParams.get("id");
      return new Response(null, { status: 200, headers: { "last-modified": funnyStamps[fileId] || "" } });
    }
    if (target.includes("api.github.com/gists")) {
      gistPatchBodies.push(JSON.parse(options.body));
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
