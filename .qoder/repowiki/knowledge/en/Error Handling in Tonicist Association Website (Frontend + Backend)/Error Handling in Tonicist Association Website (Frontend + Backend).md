---
kind: error_handling
name: Error Handling in Tonicist Association Website (Frontend + Backend)
category: error_handling
scope:
    - '**'
source_files:
    - local-api.mjs
    - api/get-gist.js
    - api/update-gist.js
    - api/assistant-response.js
    - api/get-visitCount.js
    - api/update-visitCount.js
    - src/utils/api.js
    - src/App.jsx
    - src/views/admin/AdminLogin.jsx
    - server.cjs
---

## Overview

The repository has two error-handling surfaces: a Node.js backend (`local-api.mjs` + per-endpoint handlers under `api/`) and a React frontend (`src/`). There is no centralized error class, error-code enum, or middleware library — errors are handled with plain `try/catch`, `throw new Error(...)`, and HTTP status codes returned via the Express-like `res.status(...).json({...})` helper defined in `local-api.mjs`.

## Backend error handling

### Router-level middleware (`local-api.mjs`)

`localApiMiddleware` is the single entry point for `/api/*` requests. It:
- Returns structured JSON errors for routing/validation failures: `404 { error: "API endpoint not found" }`, `405 { error: "Method not allowed" }`, `415 { error: "Expected application/json" }`, `413 { error: "Request body is too large" }`, `400 { error: "Invalid JSON" }`, `400 { error: "Expected a JSON object" }`.
- Parses POST bodies inside a `try/catch`; on parse failure it returns `400 { error: "Invalid JSON" }`.
- Wraps each route handler invocation in `handleRequest().catch(...)` at line 84–91: if an uncaught rejection occurs and headers have not been sent, it responds with `500 { error: "Local API request failed" }`; otherwise it calls `res.end()` to avoid double-sending.

This catch-all is the only global server-side error net; individual handlers still wrap their own logic in `try/catch`.

### Per-endpoint handlers (`api/*.js`)

Every handler follows the same shape: validate inputs early, then wrap the main work in `try/catch(err) { res.status(500).json({ error: "Server error", details: err.message }) }`. Examples:

- `get-gist.js`: returns `500 { error: "CONTENT_API is not defined" }` when env is missing; forwards upstream `response.status` on non-OK responses; top-level catch returns `500 { error: "Server error", details: err.message }`.
- `update-gist.js`: returns `401 { error: "Unauthorized Access" }` on bad password, `500 { error: "Server misconfiguration" }` when `GIST_ID`/`GITHUB_TOKEN` are missing, `400 { error: "Invalid content" }` on bad payload; nested `try/catch` around `response.json()` falls back to `response.text()` and returns `500 { error: "GitHub response is not valid JSON", details: text }`.
- `assistant-response.js`: validates `messages`/`systemPrompt` and returns `400 { error: "Invalid assistant request" }`; catches Groq fetch errors and returns `502 { error: "Assistant provider request failed", details: ... }`; also returns `502` when the provider's reply is not a non-empty string.
- `get-visitCount.js`, `update-visitCount.js`: similar `try/catch` returning `500` on failure.

A consistent contract emerges: **every handler returns `{ error: string }` (optionally with `details`) on failure**, and uses `res.status(code).json(...)` rather than throwing.

### Legacy static server (`server.cjs`)

`server.cjs` is a separate, older static file server that does NOT use the middleware layer. Its only error path is the `fs.readFile` callback: on `err` it writes `404` with the body `'Page not found'`. This file is not wired into `local-api.mjs`.

## Frontend error handling

### Shared fetch wrapper (`src/utils/api.js`)

`getApi(endpoint)` wraps `fetch` in `try/catch`. On `!response.ok` it throws `new Error(`HTTP error! Status: ${response.status}`)`. The `catch` block logs via `console.error("Error fetching API:", error)` and returns `null`. The JSDoc documents both the thrown error and the `null` return.

### App-level data loading (`src/App.jsx`)

Two `useEffect`-based fetches:
- `fetchData()`: calls `/api/get-gist`, and if `!res.ok` throws `new Error(data.error || "Failed to load content")`. The `catch` logs `console.error(err)` — no user-facing error state is set here; instead the component keeps `loading=true` until the promise settles, so the `LoadingModal` stays visible.
- `updateVisitCount()`: calls `/api/update-visitCount` and throws `new Error(data.error || "Failed to update visit count")` on non-OK, caught by the same pattern.

Because these catches do not update state, network failures leave the app in a loading state rather than showing an error banner.

### Admin login (`src/views/admin/AdminLogin.jsx`)

Uses local `useState` error state. On success (`res.ok && data.authenticated`) it calls `onAuthenticated(password)`; otherwise sets `setError("Incorrect password")`. The `catch` branch sets `setError("Server error: " + err.message)`. Errors are rendered inline as red text above the submit button.

### Other components

Components such as `DisplayAlert.jsx`, `RecitalCard.jsx`, etc., consume data from `ContentContext` but do not define their own error boundaries; there is no React Error Boundary in `main.jsx` or `App.jsx`.

## Conventions observed

1. **Backend error envelope**: every API handler returns `{ error: string }` (plus optional `details`) on failure, paired with an appropriate HTTP status code. Success payloads use `{ success: true, data }` or the proxied data directly.
2. **Status code mapping** (backend):
   - `400` — invalid JSON / invalid content / invalid assistant request.
   - `401` — unauthorized access (bad admin password).
   - `404` — unknown API endpoint.
   - `405` — wrong HTTP method.
   - `413` — request body too large.
   - `415` — non-JSON content type on POST.
   - `500` — missing env vars, server misconfiguration, upstream fetch failure.
   - `502` — assistant provider returned invalid/empty response.
3. **Top-level fallback**: `local-api.mjs` catches any unhandled rejection from a handler and returns `500 { error: "Local API request failed" }` unless headers were already sent.
4. **Frontend error propagation**: `App.jsx` converts non-OK responses into `throw new Error(data.error || "...")` and logs via `console.error`; `utils/api.js` throws on `!response.ok` and returns `null` from its wrapper.
5. **User-visible errors**: only `AdminLogin.jsx` surfaces errors to the UI via a `error` state variable; other views rely on the loading modal staying up when fetch fails.
6. **No custom error classes, no error codes enum, no `panic`/`recover` equivalent, no React Error Boundary.**

## Key files

- `local-api.mjs` — router middleware, validation errors, global `.catch()` fallback.
- `api/get-gist.js`, `api/update-gist.js`, `api/assistant-response.js`, `api/get-visitCount.js`, `api/update-visitCount.js`, `api/admin-auth.js` — per-endpoint handlers with uniform `try/catch` + `{ error }` envelope.
- `src/utils/api.js` — shared `getApi` wrapper.
- `src/App.jsx` — top-level fetch error conversion and logging.
- `src/views/admin/AdminLogin.jsx` — UI error state display.
- `server.cjs` — legacy static server with a single `404 'Page not found'` path.