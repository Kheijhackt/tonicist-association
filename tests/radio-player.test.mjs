import assert from "node:assert/strict";
import { test } from "node:test";
import {
  RADIO_BROWSER_MIRRORS,
  RADIO_STATION,
  resolveStreamUrl,
  secureStreamUrl,
  stationUrlPath,
} from "../src/utils/radioStations.js";

const okRow = (url, extra = {}) => ({
  stationuuid: RADIO_STATION.id,
  name: RADIO_STATION.name,
  url_resolved: url,
  lastcheckok: 1,
  ...extra,
});

const respond = (row) => ({ ok: true, status: 200, json: async () => row });

test("the station ships an https stream the site may load", () => {
  assert.match(RADIO_STATION.stream, /^https:\/\//);
  assert.ok(RADIO_STATION.id);
  assert.ok(RADIO_STATION.name);
  assert.ok(RADIO_STATION.site);
  assert.ok(RADIO_STATION.credit);
});

test("http stream urls are upgraded, unusable ones rejected", () => {
  assert.equal(
    secureStreamUrl("http://relax.stream.publicradio.org/relax.mp3"),
    "https://relax.stream.publicradio.org/relax.mp3",
  );
  assert.equal(secureStreamUrl("https://a.test/x.mp3"), "https://a.test/x.mp3");
  assert.equal(secureStreamUrl("  https://a.test/x  "), "https://a.test/x");
  assert.equal(secureStreamUrl("//a.test/x"), null);
  assert.equal(secureStreamUrl(""), null);
  assert.equal(secureStreamUrl(undefined), null);
  assert.equal(secureStreamUrl(null), null);
});

test("the lookup asks Radio Browser for this station by uuid", () => {
  const url = stationUrlPath("https://de1.api.radio-browser.info");
  assert.equal(
    url,
    `https://de1.api.radio-browser.info/json/stations/byuuid/${RADIO_STATION.id}`,
  );
});

test("a healthy api url wins, upgraded to https", async () => {
  const url = await resolveStreamUrl({
    fetchImpl: () => Promise.resolve(respond(okRow("http://cdn.test/relax.mp3"))),
  });

  assert.equal(url, "https://cdn.test/relax.mp3");
});

test("an already-secure api url is used as-is", async () => {
  const url = await resolveStreamUrl({
    fetchImpl: () =>
      Promise.resolve(respond(okRow("https://cdn.test/relax.mp3?token=1"))),
  });

  assert.equal(url, "https://cdn.test/relax.mp3?token=1");
});

test("the baked url is used when every mirror is unreachable", async () => {
  const calls = [];
  const url = await resolveStreamUrl({
    fetchImpl: (target) => {
      calls.push(target);
      return Promise.reject(new Error("offline"));
    },
  });

  assert.equal(url, RADIO_STATION.stream);
  assert.equal(calls.length, RADIO_BROWSER_MIRRORS.length);
});

test("a station Radio Browser marks unhealthy is not adopted", async () => {
  const url = await resolveStreamUrl({
    fetchImpl: () =>
      Promise.resolve(respond(okRow("http://cdn.test/relax.mp3", { lastcheckok: 0 }))),
  });

  assert.equal(url, RADIO_STATION.stream);
});

test("a row for some other station is ignored", async () => {
  // Radio Browser's /search endpoint ignores a stationuuid filter and answers
  // with an unrelated station, so a mismatched uuid must never be adopted.
  const url = await resolveStreamUrl({
    fetchImpl: () =>
      Promise.resolve(respond(okRow("http://elsewhere.test/brass.mp3", { stationuuid: "other" }))),
  });

  assert.equal(url, RADIO_STATION.stream);
});

test("a one-element list from /byuuid is read as the station", async () => {
  // Radio Browser answers this endpoint with an array, not the object.
  const url = await resolveStreamUrl({
    fetchImpl: () =>
      Promise.resolve(respond([okRow("https://cdn.test/relax.mp3")])),
  });

  assert.equal(url, "https://cdn.test/relax.mp3");
});

test("garbage payloads are treated as a failed mirror", async () => {
  const calls = [];
  for (const payload of [[], "nonsense", null, {}]) {
    const url = await resolveStreamUrl({
      mirrors: ["https://de1.api.radio-browser.info"],
      fetchImpl: () => {
        calls.push(payload);
        return Promise.resolve(respond(payload));
      },
    });
    assert.equal(url, RADIO_STATION.stream, `${JSON.stringify(payload)} is no station`);
  }

  assert.equal(calls.length, 4);
});

test("an error status falls through to the next mirror", async () => {
  const calls = [];
  const url = await resolveStreamUrl({
    mirrors: ["https://de1.api.radio-browser.info", "https://all.api.radio-browser.info"],
    fetchImpl: () => {
      calls.push(calls.length);
      if (calls.length === 1) {
        return Promise.resolve({ ok: false, status: 503, json: async () => ({}) });
      }
      return Promise.resolve(respond(okRow("https://backup.test/relax.mp3")));
    },
  });

  assert.equal(url, "https://backup.test/relax.mp3");
  assert.equal(calls.length, 2);
});

test("resolution stops at the first mirror that answers", async () => {
  const calls = [];
  await resolveStreamUrl({
    fetchImpl: (target) => {
      calls.push(target);
      return Promise.resolve(respond(okRow("https://cdn.test/relax.mp3")));
    },
  });

  assert.equal(calls.length, 1);
});
