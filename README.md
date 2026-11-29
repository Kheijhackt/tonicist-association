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

Run `node --test tests/local-api.test.mjs` to check the local adapter with
mock services; this test does not write to the configured Gist or counter.
