# Build & Deployment

<cite>
**Referenced Files in This Document**
- [vite.config.js](file://vite.config.js)
- [package.json](file://package.json)
- [vercel.json](file://vercel.json)
- [local-api.mjs](file://local-api.mjs)
- [admin-auth.js](file://api/admin-auth.js)
- [assistant-response.js](file://api/assistant-response.js)
- [get-gist.js](file://api/get-gist.js)
- [get-visitCount.js](file://api/get-visitCount.js)
- [update-gist.js](file://api/update-gist.js)
- [update-visitCount.js](file://api/update-visitCount.js)
- [server.cjs](file://server.cjs)
- [.gitignore](file://.gitignore)
- [README.md](file://README.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document explains the build system and deployment processes for this Vite-based React project. It covers:
- Vite configuration, development server setup, hot module replacement, and build optimizations
- Production build process, asset optimization, and bundle analysis
- Vercel deployment configuration, environment variable management, and preview deployments
- Local development server with API proxying and middleware
- Environment setup (development, staging, production)
- Performance monitoring, caching strategies, and CDN configuration
- Troubleshooting common build and deployment issues

## Project Structure
The repository is a client-side application built with Vite and React. It includes:
- A Vite configuration that injects environment variables and registers a local API middleware during development
- An internal API adapter that proxies requests to external services (GitHub Gist, visit counter APIs, Groq AI)
- Vercel deployment configuration for routing and static hosting
- A minimal Node server example for serving static files and a visitor count endpoint locally

```mermaid
graph TB
Dev["Developer"] --> Vite["Vite Dev Server<br/>HMR + Middleware"]
Vite --> App["React SPA"]
Vite --> LocalAPI["Local API Middleware<br/>/api/* routes"]
LocalAPI --> GetGist["/api/get-gist"]
LocalAPI --> UpdateGist["/api/update-gist"]
LocalAPI --> GetVisit["/api/get-visitCount"]
LocalAPI --> UpdateVisit["/api/update-visitCount"]
LocalAPI --> AdminAuth["/api/admin-auth"]
LocalAPI --> Assistant["/api/assistant-response"]
GetGist --> External["External Services<br/>CONTENT_API / GitHub"]
GetVisit --> VisitAPI["GET_VISIT_COUNT_API"]
UpdateVisit --> VisitAPI
UpdateGist --> GitHub["GitHub API"]
Assistant --> Groq["Groq API"]
```

**Diagram sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)
- [package.json:6-10](file://package.json#L6-L10)

## Core Components
- Vite configuration: Loads environment variables per mode, applies React plugin, and registers a development-only middleware that serves internal `/api/*` handlers.
- Local API middleware: Routes incoming `/api/*` requests to handler modules, validates payloads, enforces method constraints, and forwards to external services.
- API handlers: Implement admin authentication, content retrieval and updates via GitHub Gist, visit count operations, and an assistant response endpoint using Groq.
- Vercel configuration: Rewrites `/api/*` to the corresponding serverless functions and falls back to `index.html` for SPA routing.
- Development server utilities: A simple Node server example for static file serving and a visitor count endpoint.

Key responsibilities:
- Environment injection and middleware registration occur at dev time only.
- The same `/api/*` endpoints are available in production on Vercel as serverless functions.
- All sensitive values (tokens, passwords, service URLs) must be provided via environment variables.

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Architecture Overview
The application follows a hybrid architecture:
- Client: Vite builds a React SPA.
- Development: Vite runs a dev server with HMR and a custom middleware that handles `/api/*` by dynamically importing handler modules.
- Production: Vercel deploys static assets and serverless functions under `/api/*`.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant MW as "Local API Middleware"
participant Handler as "API Handler Module"
participant External as "External Service"
Browser->>Vite : GET /api/get-gist
Vite->>MW : Match route "/api/get-gist"
MW->>Handler : Load and call handler(req,res)
Handler->>External : Fetch CONTENT_API
External-->>Handler : JSON data
Handler-->>MW : res.status(200).json(data)
MW-->>Browser : 200 OK + JSON
```

**Diagram sources**
- [vite.config.js:9-27](file://vite.config.js#L9-L27)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)

## Detailed Component Analysis

### Vite Configuration and Development Server
- Plugins: React plugin is enabled; a custom plugin named "local-api" is applied only during development (`apply: "serve"`).
- Environment loading: Uses Vite’s `loadEnv` to load `.env*` files based on the current mode and copies selected keys into `process.env` so handlers can access them.
- Middleware: Registers `localApiMiddleware` to handle `/api/*` requests during development.
- Hot Module Replacement: Provided automatically by Vite for React components and modules.

Environment variables loaded in dev:
- `CONTENT_API`, `ADMIN_PASSWORD`, `GIST_ID`, `GITHUB_TOKEN`, `GET_VISIT_COUNT_API`, `UPDATE_VISIT_COUNT_API`, `GROQ_API_KEY`

```mermaid
flowchart TD
Start(["Dev Server Start"]) --> LoadEnv["Load env by mode"]
LoadEnv --> InjectEnv["Inject env into process.env"]
InjectEnv --> RegisterMW["Register localApiMiddleware"]
RegisterMW --> Serve["Serve SPA + HMR"]
Serve --> Request["Incoming /api/* request"]
Request --> RouteMatch{"Route exists?"}
RouteMatch --> |No| NotFound["404 Not Found"]
RouteMatch --> |Yes| ValidateMethod["Validate HTTP method"]
ValidateMethod --> ParseBody["Parse POST body (JSON)"]
ParseBody --> CallHandler["Call handler(req,res)"]
CallHandler --> Response["Return JSON response"]
```

**Diagram sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)

### Local API Middleware
Responsibilities:
- Route matching for `/api/*` paths
- Method enforcement
- POST body parsing and validation (Content-Type, size limit, object shape)
- Dynamic import of handler modules
- Error handling and consistent JSON responses

Key behaviors:
- Non-API paths pass through to Vite’s default behavior.
- Unknown routes return 404 JSON.
- Wrong methods return 405 with allowed method header.
- Invalid or oversized POST bodies return appropriate error codes (400, 413, 415).
- Unhandled errors return 500 JSON.

```mermaid
classDiagram
class LocalAPI {
+routes : Map
+maxBodyBytes : number
+localApiMiddleware(req,res,next) void
}
class Handlers {
<<module>>
}
LocalAPI --> Handlers : "dynamic import"
```

**Diagram sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

**Section sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

### API Handlers

#### Admin Authentication
- Validates password against `ADMIN_PASSWORD` from environment.
- Returns authenticated status.

**Section sources**
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

#### Content Retrieval (Gist)
- Proxies to `CONTENT_API` URL configured via environment.
- Forwards upstream status and JSON payload.

**Section sources**
- [get-gist.js:1-22](file://api/get-gist.js#L1-L22)

#### Content Update (Gist)
- Requires admin password via `verifyAdminPassword`.
- Validates presence of `GIST_ID` and `GITHUB_TOKEN`.
- Updates GitHub Gist file `tonicist-contents.json`.
- Handles non-JSON responses and propagates errors.

**Section sources**
- [update-gist.js:1-66](file://api/update-gist.js#L1-L66)
- [admin-auth.js:1-22](file://api/admin-auth.js#L1-L22)

#### Visit Count Operations
- Read: Calls `GET_VISIT_COUNT_API` and returns result.
- Write: Calls `UPDATE_VISIT_COUNT_API` and returns result.

**Section sources**
- [get-visitCount.js:1-29](file://api/get-visitCount.js#L1-L29)
- [update-visitCount.js:1-29](file://api/update-visitCount.js#L1-L29)

#### Assistant Response (Groq)
- Validates request payload and requires `GROQ_API_KEY`.
- Sends messages to Groq OpenAI-compatible endpoint with model and parameters.
- Normalizes provider errors and invalid responses.

**Section sources**
- [assistant-response.js:1-84](file://api/assistant-response.js#L1-L84)

### Vercel Deployment Configuration
- Rewrites `/api/(.*)` to `/api/$1` to invoke serverless functions.
- Fallback rewrite to `/index.html` for SPA client-side routing.

```mermaid
flowchart TD
Incoming["Incoming Request"] --> CheckAPI{"Path starts with /api/ ?"}
CheckAPI --> |Yes| RewriteAPI["Rewrite to /api/<route>"]
CheckAPI --> |No| SPA["Rewrite to /index.html"]
RewriteAPI --> RunFunction["Run serverless function"]
SPA --> ServeStatic["Serve SPA index.html"]
```

**Diagram sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)

### Build Scripts and Tooling
- Development: `npm run dev` runs Vite dev server with HMR and local API middleware.
- Build: `npm run build` produces optimized static assets.
- Preview: `npm run preview` serves the built output locally.
- Linting: `npm run lint` uses ESLint.

Dependencies:
- React ecosystem and UI libraries
- Vite (via rolldown-vite override)
- ESLint and React plugins

**Section sources**
- [package.json:6-39](file://package.json#L6-L39)

### Local Static Server Example
A minimal Node server demonstrates:
- Serving static HTML/CSS/JS files
- A simple `/api/visit` endpoint that increments a counter stored in a file

Note: This server is separate from Vite’s dev server and not used by the main build pipeline.

**Section sources**
- [server.cjs:1-57](file://server.cjs#L1-L57)

## Dependency Analysis
- Vite depends on the React plugin and the custom "local-api" plugin.
- The custom plugin depends on `local-api.mjs` for middleware.
- The middleware imports handler modules under `api/`.
- Handlers depend on environment variables and external services (GitHub, Groq, configured APIs).

```mermaid
graph LR
ViteCfg["vite.config.js"] --> Plugin["Custom 'local-api' plugin"]
Plugin --> MW["local-api.mjs"]
MW --> H1["api/get-gist.js"]
MW --> H2["api/update-gist.js"]
MW --> H3["api/get-visitCount.js"]
MW --> H4["api/update-visitCount.js"]
MW --> H5["api/admin-auth.js"]
MW --> H6["api/assistant-response.js"]
```

**Diagram sources**
- [vite.config.js:6-29](file://vite.config.js#L6-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

## Performance Considerations
- Asset Optimization: Vite’s production build performs code splitting, minification, and tree-shaking out of the box.
- Bundle Analysis: Use a bundler analyzer plugin (e.g., `rollup-plugin-visualizer`) to inspect bundle composition and identify large dependencies.
- Caching Strategy:
  - Configure long-term caching for static assets served by Vercel or your CDN.
  - Use cache-busting filenames produced by Vite.
- CDN Configuration:
  - Enable CDN caching for immutable assets.
  - Set appropriate Cache-Control headers for HTML vs. hashed assets.
- Monitoring:
  - Integrate frontend performance monitoring (e.g., web vitals) and backend observability for API latency and error rates.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Common Build Issues
- Missing environment variables in development:
  - Ensure `.env` contains required keys and restart Vite after changes.
  - Variables are injected into `process.env` only during development.
- Unexpected behavior in production:
  - Verify all required variables are set in Vercel environment settings.
  - Confirm serverless functions are deployed and accessible under `/api/*`.

**Section sources**
- [vite.config.js:12-25](file://vite.config.js#L12-L25)
- [README.md:5-17](file://README.md#L5-L17)

### API Errors
- 404 Not Found:
  - The requested path does not match any registered `/api/*` route.
- 405 Method Not Allowed:
  - The HTTP method does not match the handler’s expected method.
- 415 Unsupported Media Type:
  - POST requests must include `Content-Type: application/json`.
- 413 Payload Too Large:
  - POST body exceeds the configured maximum size.
- 400 Bad Request:
  - Invalid JSON or unexpected payload shape.
- 500 Internal Server Error:
  - Missing environment variables or upstream service failures.

**Section sources**
- [local-api.mjs:40-92](file://local-api.mjs#L40-L92)
- [get-gist.js:3-20](file://api/get-gist.js#L3-L20)
- [update-gist.js:11-64](file://api/update-gist.js#L11-L64)
- [assistant-response.js:12-82](file://api/assistant-response.js#L12-L82)

### Deployment Problems
- SPA routing broken:
  - Ensure Vercel rewrites fallback to `/index.html` are present.
- API routes not working:
  - Confirm Vercel rewrites map `/api/*` to serverless functions.
  - Verify environment variables are set in Vercel dashboard.
- Local development mismatch:
  - Confirm local `.env` matches production variables where applicable.
  - Restart Vite after updating `.env`.

**Section sources**
- [vercel.json:3-6](file://vercel.json#L3-L6)
- [README.md:5-17](file://README.md#L5-L17)

### Security Notes
- Never commit secrets:
  - `.env` and `.env*.local` are ignored by Git.
- Restrict admin endpoints:
  - Enforce strong passwords and consider additional auth measures in production.

**Section sources**
- [.gitignore:26-28](file://.gitignore#L26-L28)
- [admin-auth.js:5-11](file://api/admin-auth.js#L5-L11)

## Conclusion
This project leverages Vite for fast development with HMR and a custom middleware to mirror production API behavior locally. Production runs on Vercel with serverless functions for `/api/*` and static SPA assets. Proper environment configuration is essential across development and production. Follow the troubleshooting guide to resolve common issues and apply performance best practices to optimize user experience.