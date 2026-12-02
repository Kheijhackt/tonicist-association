---
kind: configuration_system
name: Environment-based Configuration via Vite loadEnv and process.env
category: configuration_system
scope:
    - '**'
source_files:
    - .env
    - vite.config.js
    - local-api.mjs
    - vercel.json
    - server.cjs
    - src/utils/api.js
    - api/get-gist.js
    - api/admin-auth.js
    - api/update-gist.js
    - api/assistant-response.js
---

## Overview

The Tonicist website uses a minimal, environment-variable-driven configuration system. There is no dedicated config loader library or schema validation — configuration is read directly from `process.env` at runtime (Node backend) and injected into the frontend build via Vite's `loadEnv`.

## Key Files

- `.env` — single source of truth for all secrets and endpoints (not committed; listed in `.gitignore`).
- `vite.config.js` — bootstraps env loading during dev and forwards selected variables to `process.env` so the local API middleware can access them.
- `local-api.mjs` — development-only Express-like middleware that routes `/api/*` requests to per-endpoint handlers under `api/`; reads `process.env` for `CONTENT_API`, `GIST_ID`, `GITHUB_TOKEN`, `GET_VISIT_COUNT_API`, `UPDATE_VISIT_COUNT_API`, `GROQ_API_KEY`.
- `server.cjs` — legacy static server (not used by the current Vite pipeline); hard-codes `PORT = 9999` and persists visit count to `count.txt` on disk.
- `vercel.json` — deployment configuration for Vercel: rewrites `/api/(.*)` to the platform's serverless functions and falls back `/(.*)` to `index.html` for SPA routing.
- `src/utils/api.js` — thin fetch wrapper used by React components; does not inject base URLs — callers pass full endpoint strings.

## Architecture & Conventions

### Environment variable loading

`vite.config.js` calls `loadEnv(mode, server.config.envDir, "")` inside a custom plugin's `configureServer` hook. It then copies a **whitelist** of keys into `process.env`:

```
CONTENT_API
ADMIN_PASSWORD
GIST_ID
GITHUB_TOKEN
GET_VISIT_COUNT_API
UPDATE_VISIT_COUNT_API
GROQ_API_KEY
```

This whitelist is the only mechanism by which `.env` values reach the Node-side API handlers during development. The third argument `""` means Vite exposes all env vars as `import.meta.env.*` to the browser bundle too, but the codebase never uses `import.meta.env` — it relies on the explicit forwarding above.

### Backend configuration

Each handler in `api/` reads its own dependencies from `process.env` directly:

- `api/get-gist.js` → `process.env.CONTENT_API`
- `api/get-visitCount.js` → `process.env.GET_VISIT_COUNT_API`
- `api/update-visitCount.js` → `process.env.UPDATE_VISIT_COUNT_API`
- `api/admin-auth.js` → `process.env.ADMIN_PASSWORD`
- `api/update-gist.js` → `process.env.GIST_ID`, `process.env.GITHUB_TOKEN`
- `api/assistant-response.js` → `process.env.GROQ_API_KEY`

There is no central config object, no schema validation, and no default-value fallbacks — missing variables are passed through as `undefined` and handled ad-hoc by each handler.

### Deployment configuration

`vercel.json` declares two rewrite rules:
1. `/api/(.*)` → `/api/$1` (Vercel serverless function routing)
2. `/(.*)` → `/index.html` (SPA client-side routing fallback)

No build-time env var substitution is configured in `vercel.json`; Vercel injects env vars at runtime through its dashboard/project settings.

### Legacy/static-server config

`server.cjs` is an independent, self-contained HTTP server with hard-coded constants (`PORT = 9999`, `COUNT_FILE = path.join(__dirname, 'count.txt')`) and no environment variable support. It appears to be a historical artifact — the active dev/build flow goes through Vite + `local-api.mjs`.

## Conventions & Constraints

- **Single env file**: All runtime configuration lives in one `.env` at the repo root; there are no `.env.development`, `.env.production`, or per-environment variants.
- **Explicit allowlist**: Only the seven keys enumerated in `vite.config.js` are forwarded to `process.env` during dev. Any other `.env` key is ignored by the local API layer.
- **No defaults**: Handlers do not define fallback values for missing env vars; absence is treated as an error condition upstream of the handler logic.
- **No schema validation**: There is no zod/joi/Yup-style validation of env shape — correctness is enforced implicitly by the handler implementations.
- **Secrets in env only**: Secrets (`ADMIN_PASSWORD`, `GITHUB_TOKEN`, `GROQ_API_KEY`) are expected to be provided exclusively through environment variables; they are not embedded in source files.
- **Frontend has no base URL abstraction**: `src/utils/api.js` takes a full endpoint URL string; callers must construct the complete URL themselves rather than relying on a configurable base URL.
- **Deployment surface is Vercel**: `vercel.json` is the sole deployment manifest; there is no Dockerfile, PM2 config, or systemd unit file.