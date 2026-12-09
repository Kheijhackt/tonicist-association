import assert from "node:assert/strict";
import test from "node:test";
import {
  buildTimestampedLink,
  fetchVideoDescription,
  parseChapterDescription,
  timestampToSeconds,
} from "../youtube-collection.mjs";

// Realistic recap description: two-space separators, zero-padded minutes with a
// " - " separator, an h:mm:ss timestamp, production extras, and prose lines.
const recapDescription = [
  "18th Piano Performance Video Recap (28/06/2026) - Tonicist Association",
  "",
  "0:00  Programme Note",
  "0:12  Andrea Vanzo - Valzer D'inverno: Live at the 18th Recital",
  "00:37 - Martin & Christine | Beethoven: Violin Sonata No.5 in F major, Op.24 - I. Allegro",
  "3:05  Chopin - Nocturne in E-flat major, Op. 9 No. 2",
  "1:02:46 — Schubert - Impromptu in G-flat major, Op. 90 No. 3",
  "5:10  Group Screenshots.",
  "6:00  programme notes: read by the host",
  "8:00 \uFFFD",
  "8:10  Beethoven \uFFFD Sonata",
  "9:00",
  "Performed by: Anna, Ben & Chris",
  "Group Screenshot",
  "Outro",
].join("\r\n");

test("timestampToSeconds converts m:ss and h:mm:ss", () => {
  assert.equal(timestampToSeconds("0:00"), 0);
  assert.equal(timestampToSeconds("2:46"), 166);
  assert.equal(timestampToSeconds("02:46"), 166);
  assert.equal(timestampToSeconds("59:59"), 3599);
  assert.equal(timestampToSeconds("1:02:46"), 3766);
});

test("timestampToSeconds rejects malformed input", () => {
  for (const value of ["", null, undefined, "abc", "1:xx", "1", "1:2:3:4", "12:34:56:78"]) {
    assert.equal(timestampToSeconds(value), null, `expected null for ${JSON.stringify(value)}`);
  }
});

test("parseChapterDescription extracts real chapter lines and filters production extras", () => {
  const chapters = parseChapterDescription(recapDescription);

  assert.deepEqual(
    chapters.map((chapter) => chapter.timestamp),
    ["0:12", "00:37", "3:05", "8:10", "1:02:46"],
  );
  assert.deepEqual(
    chapters.map((chapter) => chapter.startSeconds),
    [12, 37, 185, 490, 3766],
  );
  assert.deepEqual(
    chapters.map((chapter) => chapter.title),
    [
      "Andrea Vanzo - Valzer D'inverno: Live at the 18th Recital",
      "Martin & Christine | Beethoven: Violin Sonata No.5 in F major, Op.24 - I. Allegro",
      "Chopin - Nocturne in E-flat major, Op. 9 No. 2",
      "Beethoven \uFFFD Sonata",
      "Schubert - Impromptu in G-flat major, Op. 90 No. 3",
    ],
  );

  // Programme notes and group screenshots are not musical pieces.
  assert.ok(chapters.every((chapter) => !/programme|screenshot/i.test(chapter.title)));
  // A replacement glyph inside a real title is kept; a glyph-only title is not.
  assert.ok(chapters.every((chapter) => chapter.title.trim()));
});

test("en and em dash separators are stripped only when leading", () => {
  assert.deepEqual(parseChapterDescription("1:00 – Debussy - Clair de Lune"), [
    { title: "Debussy - Clair de Lune", timestamp: "1:00", startSeconds: 60 },
  ]);
  assert.deepEqual(parseChapterDescription("2:00 — Chopin - Ballade No.1"), [
    { title: "Chopin - Ballade No.1", timestamp: "2:00", startSeconds: 120 },
  ]);
});

test("titles are kept verbatim after a zero-padded timestamp", () => {
  const [chapter] = parseChapterDescription(
    "00:37 - Martin & Christine | Beethoven: Violin Sonata No.5 in F major - I. Allegro",
  );
  assert.equal(
    chapter.title,
    "Martin & Christine | Beethoven: Violin Sonata No.5 in F major - I. Allegro",
  );
  assert.equal(chapter.timestamp, "00:37");
  assert.equal(chapter.startSeconds, 37);
});

test("chapters are returned in ascending timestamp order", () => {
  const chapters = parseChapterDescription("2:00  Third\n0:30  First\n1:15  Second");
  assert.deepEqual(
    chapters.map((chapter) => [chapter.title, chapter.startSeconds]),
    [
      ["First", 30],
      ["Second", 75],
      ["Third", 120],
    ],
  );
});

test("lines without a leading timestamp are ignored", () => {
  const chapters = parseChapterDescription(
    [
      "Intro",
      "Performed by: Anna, Ben & Chris",
      "12 - not a timestamp",
      "",
      "1:00  Real Piece",
      "Outro",
    ].join("\n"),
  );
  assert.deepEqual(chapters, [{ title: "Real Piece", timestamp: "1:00", startSeconds: 60 }]);
});

test("empty descriptions produce no chapters", () => {
  assert.deepEqual(parseChapterDescription(""), []);
  assert.deepEqual(parseChapterDescription(null), []);
  assert.deepEqual(parseChapterDescription(undefined), []);
});

// The 22nd recap's description as captured live from
// https://www.youtube.com/watch?v=xKvRXvTVDjw on 2026-12-09, verbatim
// (performer headings and blank lines included). The video is 23:43 (1423 s)
// and the player sends that length as the string "1423".
const recap22 = [
  "Intro",
  "0:00  Programme Note",
  "",
  "Ash",
  "0:12  Andrea Vanzo - Valzer D'inverno: Original, Variation & The Butterfly",
  "",
  "Jiyoung",
  "2:46  Frédéric Chopin - Scherzo No.1 in B Minor Op.20",
  "",
  "Eveline",
  "7:01  Frederic Chopin - Preludes Op. 28 No. 20",
  "8:50  Franz Schubert - Impromptu Op. 90 No. 3",
  "",
  "Brown",
  "10:34  Joseph Haydn - Keyboard Sonata in E-flat Major, Hob.XVI:52",
  "",
  "Edwin",
  "20:57  Ludwig Van Beethoven - Allemande in A Major ",
  "22:13  Friedrich Burgmüller - The Return, Op. 100 No. 23",
  "",
  "Outro",
  "23:24  Group Screenshot",
].join("\n");

test("every piece chapter is kept with its own start, in video order", () => {
  const chapters = parseChapterDescription(recap22);

  assert.deepEqual(
    chapters.map((chapter) => [chapter.startSeconds, chapter.title]),
    [
      [12, "Andrea Vanzo - Valzer D'inverno: Original, Variation & The Butterfly"],
      [166, "Frédéric Chopin - Scherzo No.1 in B Minor Op.20"],
      [421, "Frederic Chopin - Preludes Op. 28 No. 20"],
      [530, "Franz Schubert - Impromptu Op. 90 No. 3"],
      [634, "Joseph Haydn - Keyboard Sonata in E-flat Major, Hob.XVI:52"],
      [1257, "Ludwig Van Beethoven - Allemande in A Major"],
      [1333, "Friedrich Burgmüller - The Return, Op. 100 No. 23"],
    ],
  );
  // Only the title and the start survive; no length or formatted timestamp text
  // is carried, and the start time reaches the Gist through the link instead.
  assert.deepEqual(Object.keys(chapters[0]).sort(), ["startSeconds", "timestamp", "title"]);
});

test("programme note and group screenshot chapters are never pieces", () => {
  const chapters = parseChapterDescription(
    "0:10  Piece A\n2:00  Group Screenshot\n3:00  Piece B\n4:00  Programme Note",
  );
  assert.deepEqual(
    chapters.map((chapter) => chapter.title),
    ["Piece A", "Piece B"],
  );
});

test("duplicate start timestamps keep one chapter", () => {
  const chapters = parseChapterDescription("1:00  First\n1:00  Second\n2:00  Third");
  assert.deepEqual(
    chapters.map((chapter) => chapter.title),
    ["First", "Third"],
  );
});

test("buildTimestampedLink points at the video and start second", () => {
  assert.equal(buildTimestampedLink("vid18", 12), "https://www.youtube.com/watch?v=vid18&t=12s");
  assert.equal(buildTimestampedLink("vid18", 0), "https://www.youtube.com/watch?v=vid18&t=0s");
  assert.equal(
    buildTimestampedLink("a b/c", 5),
    "https://www.youtube.com/watch?v=a%20b%2Fc&t=5s",
  );
});

function stubFetch(handler) {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    return handler(String(url), options);
  };
  return {
    calls,
    restore() {
      globalThis.fetch = originalFetch;
    },
  };
}

// A watch page shaped like the real one: the player response is an inline JSON
// object containing braces and quotes inside the description.
function watchPageHtml(description) {
  const videoDetails = { videoId: "vid18", shortDescription: description, lengthSeconds: "1423" };
  const playerResponse = {
    playabilityStatus: { status: "OK", reason: 'A reason with { braces } and a "quote"' },
    videoDetails,
  };
  return `<html><body><script nonce="abc">var ytInitialPlayerResponse = ${JSON.stringify(
    playerResponse,
  )};</script></body></html>`;
}

test("fetchVideoDescription reads shortDescription from the watch page", async () => {
  const description = '0:12  Andrea Vanzo - Valzer D\'inverno: "Live" {encore}';
  const stub = stubFetch(() => new Response(watchPageHtml(description), { status: 200 }));

  try {
    const actual = await fetchVideoDescription("vid18");
    assert.equal(actual, description);
    assert.equal(stub.calls.length, 1);
    assert.equal(
      stub.calls[0].url,
      "https://www.youtube.com/watch?v=vid18&hl=en",
    );
    assert.ok(stub.calls[0].options.signal instanceof AbortSignal);
    assert.match(stub.calls[0].options.headers["user-agent"], /Mozilla/);
  } finally {
    stub.restore();
  }
});

test("a decoy player response without video details is skipped", async () => {
  // The live page repeats the marker; the first blob can lack videoDetails.
  const html =
    '<script nonce="a">var ytInitialPlayerResponse = {"playabilityStatus":{"status":"OK"}};</script>' +
    '<script nonce="b">window.ytplayer.bootstrapPlayerResponse = window["ytInitialPlayerResponse"];</script>' +
    '<script nonce="c">var ytInitialPlayerResponse = {"videoDetails":{"videoId":"vid18","shortDescription":"0:12  Andrea","lengthSeconds":"1423"}};</script>';
  const stub = stubFetch(() => new Response(html, { status: 200 }));

  try {
    assert.equal(await fetchVideoDescription("vid18"), "0:12  Andrea");
  } finally {
    stub.restore();
  }
});

test("fetchVideoDescription encodes the video id", async () => {
  const stub = stubFetch(() => new Response(watchPageHtml(""), { status: 200 }));

  try {
    await fetchVideoDescription("a b");
    assert.equal(stub.calls[0].url, "https://www.youtube.com/watch?v=a%20b&hl=en");
  } finally {
    stub.restore();
  }
});

test("fetchVideoDescription resolves an empty string only for an explicit empty description", async () => {
  const stub = stubFetch(
    () =>
      new Response(
        '<script>var ytInitialPlayerResponse = {"videoDetails":{"shortDescription":""}};</script>',
        { status: 200 },
      ),
  );

  try {
    assert.equal(await fetchVideoDescription("vid18"), "");
  } finally {
    stub.restore();
  }
});

test("fetchVideoDescription rejects when the description field is missing", async () => {
  for (const html of [
    '<script>var ytInitialPlayerResponse = {"videoDetails":{}};</script>',
    '<script>var ytInitialPlayerResponse = {"videoDetails":{"videoId":"vid18"}};</script>',
  ]) {
    const stub = stubFetch(() => new Response(html, { status: 200 }));
    try {
      await assert.rejects(
        fetchVideoDescription("vid18"),
        /YouTube watch page did not expose a description/,
      );
    } finally {
      stub.restore();
    }
  }
});

test("fetchVideoDescription rejects when the page does not expose video details", async () => {
  for (const html of [
    "<html><body>No player response here</body></html>",
    '<script>var ytInitialPlayerResponse = {"playabilityStatus":{"status":"OK"}};</script>',
    '<script>var ytInitialPlayerResponse = {"videoDetails":null};</script>',
    '<script>var ytInitialPlayerResponse = {"videoDetails":"not an object"};</script>',
  ]) {
    const stub = stubFetch(() => new Response(html, { status: 200 }));
    try {
      await assert.rejects(
        fetchVideoDescription("vid18"),
        /YouTube watch page did not expose video details/,
      );
    } finally {
      stub.restore();
    }
  }
});

test("fetchVideoDescription does not call the network without a video id", async () => {
  const stub = stubFetch(() => {
    throw new Error("fetch should not be called");
  });

  try {
    assert.equal(await fetchVideoDescription(""), "");
    assert.equal(stub.calls.length, 0);
  } finally {
    stub.restore();
  }
});

test("fetchVideoDescription rejects when the watch page fails", async () => {
  const stub = stubFetch(() => new Response("nope", { status: 404 }));

  try {
    await assert.rejects(fetchVideoDescription("gone"), /YouTube responded with 404/);
  } finally {
    stub.restore();
  }
});

test("fetchVideoDescription aborts a watch page that never answers", async () => {
  const stub = stubFetch(
    (url, options) =>
      new Promise((resolve, reject) => {
        options.signal.addEventListener("abort", () =>
          reject(new DOMException("Aborted", "AbortError")),
        );
      }),
  );

  try {
    await assert.rejects(fetchVideoDescription("vid18", { timeoutMs: 10 }), /Abort/);
  } finally {
    stub.restore();
  }
});
