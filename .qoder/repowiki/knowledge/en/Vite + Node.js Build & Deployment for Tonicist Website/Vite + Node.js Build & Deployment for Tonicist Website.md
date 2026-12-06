---
kind: build_system
name: Vite + Node.js Build & Deployment for Tonicist Website
category: build_system
scope:
    - '**'
source_files:
    - package.json
    - vite.config.js
    - local-api.mjs
    - server.cjs
    - vercel.json
    - eslint.config.js
    - tests/local-api.test.mjs
---

## Build System Overview

The project is a small monorepo combining a Vite/React frontend and a Node.js backend. There is no Makefile, Dockerfile, or CI pipeline in the repository; build and deployment are driven by npm scripts, Vite configuration, and a Vercel deployment descriptor.

### Toolchain

- **Frontend bundler**: Vite (aliased to `rolldown-vite@7.2.5` via an `overrides` entry in `package.json`).
- **Framework**: React 19 with `@vitejs/plugin-react`.
- **Linting**: ESLint 9 flat config (`eslint.config.js`) using `@eslint/js`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh`.
- **Runtime server**: A plain Node.js `http` server (`server.cjs`) for serving static files locally, plus a Vite dev middleware (`local-api.mjs`) that proxies `/api/*` requests to per-endpoint handlers under `api/`.
- **Deployment target**: Vercel, configured via `vercel.json`.
- **Testing**: Node's built-in `node:test` runner against a real Vite dev server (`tests/local-api.test.mjs`).

### Key Files

- `package.json` — defines `dev`, `build`, `lint`, `preview` scripts; pins dependencies and overrides `vite` to `rolldown-vite`.
- `vite.config.js` — registers the React plugin and a custom `local-api` plugin that loads environment variables (`CONTENT_API`, `ADMIN_PASSWORD`, `GIST_ID`, `GITHUB_TOKEN`, `GET_VISIT_COUNT_API`, `UPDATE_VISIT_COUNT_API`, `GROQ_API_KEY`) into `process.env` during `serve` mode and mounts `localApiMiddleware`.
- `local-api.mjs` — route table mapping `/api/*` paths to dynamically imported handler modules; validates content-type, enforces a 4 MB body limit, parses JSON bodies, and returns structured error responses (400, 401, 404, 405, 413, 500).
- `server.cjs` — standalone Node HTTP server on port 9999 that serves `home.html` and other static assets and tracks a visitor count in `count.txt`.
- `vercel.json` — rewrites `/api/(.*)` to `/api/$1` and all other routes to `/index.html` (SPA fallback).
- `eslint.config.js` — flat config ignoring `dist`, targeting `**/*.{js,jsx}`, enforcing `no-unused-vars` with an `^[A-Z_]` ignore pattern.
- `tests/local-api.test.mjs` — integration tests that spin up a mock upstream HTTP server, configure env vars, start a Vite server, and assert API contracts.

### Architecture & Conventions

- **Build output**: `npm run build` runs `vite build`; artifacts land in the default `dist/` directory (ignored by ESLint via `globalIgnores(['dist'])`).
- **Environment handling**: Environment variables are loaded at dev-time only through Vite's `loadEnv` inside the `local-api` plugin; production deployments rely on platform-provided env (e.g., Vercel) since `vite.config.js` only applies the env-loading block under `apply: 'serve'`.
- **API routing convention**: Every endpoint lives as a separate module under `api/` and must be registered in the `routes` object in `local-api.mjs`. The router matches exact pathnames, checks HTTP method, and lazily imports the handler module on first request.
- **Error contract**: All API errors return JSON objects with an `error` string field and appropriate status codes; POST endpoints require `Content-Type: application/json` and reject non-object bodies.
- **Static serving**: `server.cjs` maps URL paths directly to filesystem paths under `__dirname`, with explicit content-type detection for `.css` and `.js`.
- **Deployment**: `vercel.json` provides SPA rewrite rules so client-side routing works after a full-page reload; the `/api` prefix is passed through unchanged to Vercel functions/handlers.

### Conventions & Constraints Observed

- Scripts are invoked via npm: `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`.
- The Vite alias `vite: npm:rolldown-vite@7.2.5` is pinned both in `devDependencies` and `overrides`, ensuring consistent resolver behavior.
- Only the listed environment keys are injected into `process.env` during development: `CONTENT_API`, `ADMIN_PASSWORD`, `GIST_ID`, `GITHUB_TOKEN`, `GET_VISIT_COUNT_API`, `UPDATE_VISIT_COUNT_API`, `GROQ_API_KEY`.
- Request body size is capped at 4 MB (`maxBodyBytes = 4 * 1024 * 1024`); oversized payloads return 413.
- Unknown routes return 404 with `{ error: "API endpoint not found" }`; wrong HTTP methods return 405 with an `Allow` header set to the single allowed method.
- Invalid JSON bodies return 400 with `{ error: "Invalid JSON" }`; non-object bodies return 400 with `{ error: "Expected a JSON object" }`.
- Linting ignores the `dist` directory and treats identifiers matching `^[A-Z_]` as unused-variable exceptions.
- Tests use Node's native `node:test` framework and assert strict equality/deep equality against the live Vite server.

### Notable Absences

- No `Makefile`, `Dockerfile`, or containerization configuration exists in the repository.
- No GitHub Actions workflow or other CI pipeline is present (only `.github/copilot-instructions.md`).
- Versioning is fixed at `0.0.0` in `package.json` with no release tagging or changelog automation observed.