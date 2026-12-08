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
only `performances.videos`, `gallery.groupPhotos.images` and
`gallery.funnyMoments.images`; every other section is written back unchanged.

- `POST /api/soft-refresh` appends records that are not in the Gist yet and
  never edits or deletes an existing one. Performances are matched by the recital
  ordinal in their title, photos and funny moments by Drive file id, so a second
  photo of the same recital is appended beside the first.
- `POST /api/hard-refresh` rebuilds those three arrays from the current Drive
  contents. It repairs mistyped links and deletes records whose file is gone from
  Drive, and it discards manual edits inside the three arrays.

A performance is only listed once its YouTube recap exists, because the recap supplies the
card thumbnail. A programme note whose recital has no recap yet is reported under
`pendingNotes` and skipped, and a hard refresh drops a stored performance that has no
matching recap. A missing programme note never blocks a card: the recital is listed with an
empty `pdfPath`.

Both need `DRIVE_PROGRAMME_NOTES_FOLDER_ID`, `DRIVE_GROUP_PHOTOS_FOLDER_ID`,
`DRIVE_FUNNY_MOMENTS_FOLDER_ID` and `YOUTUBE_CHANNEL_HANDLE`, plus no Google API
key: folders are read through the public `embeddedfolderview` listing, so all
three folders must stay shared as "anyone with the link". Run a hard refresh
first, because a soft refresh cannot repair a link that was pasted wrongly —
it would append the correct file as a second record with the same ordinal.

Two limits to keep in mind. The channel listing is read from one page of the Videos tab, so
only the ~25 newest uploads are seen; when the channel outgrows that, a hard refresh stops
finding the oldest recaps and would delete those performances. The folder listings come from
Google's undocumented `embeddedfolderview` page, which can change shape without notice — a
refresh reporting 0 files usually means sharing was turned off, not that the folder is empty.

Run `node --test tests/gist-refresh.test.mjs` to check both modes against mock
Drive, YouTube and GitHub services; it never writes to the configured Gist.

See [docs/gist-refresh.md](docs/gist-refresh.md) for the naming rules admins follow when they
add content.

Run `node --test tests/local-api.test.mjs` to check the local adapter with
mock services; this test does not write to the configured Gist or counter.
