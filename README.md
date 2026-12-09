# Toncist Association

This is the official website of Tonicist Association founded by Acemca Lam.

## Local development

Run `npm run dev` with the server environment variables in `.env`. Vite runs
the same `/api/*` handlers locally, so the browser uses the Gist and other
services without receiving the server credentials. Restart Vite after changing
`.env`. Vercel continues to run the handlers in production.

The Gist uses `CONTENT_API`. Admin authentication and saving also require
`ADMIN_PASSWORD`, `GIST_ID`, and `GITHUB_TOKEN`. Visit counts require
`GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API`. Local requests use the real
services: visiting the site increments the configured counter, and saving in
the admin panel updates the configured Gist. React StrictMode can run effects
more than once in development.

## FAQ content

`faqs` in the Gist is
`{ title, categories: [{ id, name }], items: [{ question, answer, pdfPath, category }] }`.
`category` on an item is a category `id` (a kebab-case slug such as `joining`),
not the display name. Category order sets the heading order on `/faqs`, and item
order sets the order inside a group; categories with no items are only shown in
the admin editor. A Gist that still has the flat `{ title, items }` shape, or an
item whose `category` is missing or unknown, is normalized when the page renders:
the questions land under `General` (legacy) or `Uncategorized`, and the next save
from the admin panel writes the normalized shape back.

## Gist refresh

The admin panel offers two buttons that read content straight from Google Drive
and YouTube instead of requiring every link to be pasted by hand. They rewrite
only `performances.videos`, `gallery.groupPhotos.images`,
`gallery.funnyMoments.images` and `collection.items`; every other section is
written back unchanged.

- `POST /api/soft-refresh` appends records that are not in the Gist yet and
  never deletes an existing one. Performances are matched by the recital
  ordinal in their title, photos and funny moments by Drive file id, so a second
  photo of the same recital is appended beside the first. Collection entries are
  matched by video id plus start second (`<videoId>#<seconds>`), derived from the
  stored link so hand-edited rows still match. Its only edit to a stored row is
  dropping legacy `timestamp` / `length` fields, which now live in the link.
- `POST /api/hard-refresh` rebuilds those arrays from the current Drive and
  YouTube contents. It repairs mistyped links and deletes records whose file is
  gone from Drive, and it discards manual edits inside those arrays. If a recap
  video's description cannot be fetched, that video's existing collection
  entries are kept instead of deleted.

A performance is only listed once its YouTube recap exists, because the recap supplies the
card thumbnail. A programme note whose recital has no recap yet is reported under
`pendingNotes` and skipped, and a hard refresh drops a stored performance that has no
matching recap. A missing programme note never blocks a card: the recital is listed with an
empty `pdfPath`.

## Collection

`collection` in the Gist is
`{ title: "Collection", items: [{ videoId, title, link }] }`.
Each item is one musical piece read from a recap video's description: a line
that starts with a timestamp (`0:00`, `12:34` or `1:02:34`) and a title. Lines
titled **Programme Note** or **Group Screenshot** are production extras and are
skipped, as are performer headers and lines without a timestamp. `link` is the
watch URL with `&t=<seconds>s`, so the start time is carried by the link itself
rather than a separate field, and the site renders the items as cards on
`/collection` that show the title and open the video at that moment.

Because no duration is stored, nothing has to be derived: the piece ends where
the next chapter starts, which is what YouTube's own chapter list does. Rows
written by earlier versions still carry `timestamp` / `length`; either refresh
mode drops those fields on the next write (`collection.prunedTimes` in the
summary) without touching the title or the link.

Soft refresh only adds pieces, keyed by video id and start second, and never
deletes a collected entry or changes a stored title or link, so editing a
timestamp that was already collected adds a second entry rather than moving the
old one. Apart from the timing-field cleanup above, a soft refresh writes only
when it has something new. When it writes, it re-normalises the stored
list to newest video first and start time ascending within each video. Run a hard
refresh after editing descriptions: it rebuilds the whole list and removes
entries whose timestamp line no longer exists. A video
with no timestamp lines contributes nothing new (a video never collected stays
absent, not broken), and cards already collected from a video whose description
no longer lists timestamps stay until a hard refresh. The collection is built
only from recap-titled uploads; Tom's performance and technical tutorials are
ignored.

Both need `DRIVE_PROGRAMME_NOTES_FOLDER_ID`, `DRIVE_GROUP_PHOTOS_FOLDER_ID`,
`DRIVE_FUNNY_MOMENTS_FOLDER_ID` and `YOUTUBE_CHANNEL_HANDLE`, plus no Google API
key: folders are read through the public `embeddedfolderview` listing, so all
three folders must stay shared as "anyone with the link". Run a hard refresh
first, because a soft refresh cannot repair a link that was pasted wrongly —
it would append the correct file as a second record with the same ordinal.

Two limits to keep in mind. The channel listing is read from one page of the Videos tab, so
only the ~25 newest uploads are seen; when the channel outgrows that, a hard refresh stops
finding the oldest recaps and would delete those performances and their collection entries.
Collection extraction also reads each recap's public watch page one at a time in small
batches, so a full scan costs one request per recap; if YouTube starts requiring consent or
changes the page shape, those videos land in `collection.fetchErrors` and their existing
entries are kept by a hard refresh. The folder listings come from
Google's undocumented `embeddedfolderview` page, which can change shape without notice — a
refresh reporting 0 files usually means sharing was turned off, not that the folder is empty.

Run `node --test tests/gist-refresh.test.mjs` to check both modes against mock
Drive, YouTube and GitHub services; it never writes to the configured Gist.

See [docs/gist-refresh.md](docs/gist-refresh.md) for the naming rules admins follow when they
add content.

Run `node --test tests/local-api.test.mjs` to check the local adapter with
mock services; this test does not write to the configured Gist or counter.

## Background music

`RadioPlayer.jsx` plays one live classical radio channel in the background: no
account, no API key, no uploaded audio files. It reaches visitors through the
public Radio Browser API, which only supplies the current stream address.

The behaviour is deliberately asymmetric, because browsers refuse to start
unmuted audio on their own:

- Opening the site is silent.
- The first navigation tab clicked starts the music — that click is the gesture
  the browser requires — and it then keeps playing on every page.
- That automatic start happens once per visit only. Pressing the home button to
  stop means "no music while I browse", so no later tab click restarts it; only
  pressing the button again does.
- Only the home page shows the button, so that is the only place a visitor can
  stop it, or restart it by hand.

Volume is fixed at 0.3 and there is no slider, no station picker and no track
title. The title is not a design choice: Radio Browser reports no now-playing
data for this station and a browser cannot read metadata out of a live stream,
so the piece being played is unknowable from the page.

To change the channel, edit `RADIO_STATION` in `src/utils/radioStations.js`:
`id` is the station's `stationuuid` at radio-browser.info and `stream` must be an
`https://` URL, because the site is served over https and browsers drop
mixed-content media. The API is only consulted to pick up a changed stream
address; if it is unreachable the `stream` URL above is used, so the button never
depends on it.

Run `node --test tests/radio-player.test.mjs` to check the URL rules and the
fallback. If the music goes permanently silent, that is the station, not the
site: swap the entry for another `stationuuid` rather than debugging code.
