# Configuration & Deployment

<cite>
**Referenced Files in This Document**
- [vercel.json](file://vercel.json)
- [vite.config.js](file://vite.config.js)
- [package.json](file://package.json)
- [.gitignore](file://.gitignore)
- [README.md](file://README.md)
- [local-api.mjs](file://local-api.mjs)
- [server.cjs](file://server.cjs)
- [api/get-gist.js](file://api/get-gist.js)
- [api/get-visitCount.js](file://api/get-visitCount.js)
- [src/utils/api.js](file://src/utils/api.js)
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
10. [Appendices](#appendices)

## Introduction
This document explains how the project is configured and deployed, focusing on Vercel deployment configuration, Vite build setup, environment variable management, secret handling, scripts, version control practices, and operational guidance for staging and production. It also covers scaling considerations, performance optimization, and maintenance tasks for the deployed application.

## Project Structure
The repository is a React + Vite frontend with serverless API handlers under `api/`. Development uses Vite with a local middleware that proxies `/api/*` requests to the same handlers. Production runs on Vercel, where `vercel.json` rewrites routes to serve the SPA and forward API calls to serverless functions.

```mermaid
graph TB
Client["Browser"] --> Vercel["Vercel Edge Runtime"]
Vercel --> Rewrite["Route Rewrites<br/>vercel.json"]
Rewrite --> SPA["SPA Build Output<br/>index.html"]
Rewrite --> API["Serverless Handlers<br/>api/*.js"]
API --> External["External Services<br/>GitHub Gist, Visit Counter, Groq"]
```

**Diagram sources**
- [vercel.json:3-6](file://vercel.json#L3-L6)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)
- [vercel.json:1-8](file://vercel.json#L1-L8)

## Core Components
- Vercel deployment configuration: route rewrites for SPA and API.
- Vite development configuration: React plugin, local API middleware, environment loading.
- Local API middleware: request validation, body parsing, dynamic handler loading.
- Serverless API handlers: external service integration using environment variables.
- Scripts: development, build, lint, preview.
- Version control: ignore patterns for secrets and build artifacts.

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [package.json:1-41](file://package.json#L1-L41)
- [.gitignore:1-29](file://.gitignore#L1-L29)

## Architecture Overview
The runtime architecture differs between development and production:

- Development (Vite):
  - The dev server serves the SPA.
  - A custom Vite plugin loads environment variables and mounts a local API middleware.
  - Requests to `/api/*` are handled by `local-api.mjs`, which validates input and dynamically imports the matching handler from `api/`.

- Production (Vercel):
  - Static assets are served from the Vercel build output.
  - Route rewrites direct `/api/*` to serverless functions (`api/*.js`).
  - Other routes fall back to `index.html` for client-side routing.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Vite as "Vite Dev Server"
participant Middleware as "Local API Middleware"
participant Handler as "API Handler"
participant External as "External Service"
Browser->>Vite : GET /api/get-gist
Vite->>Middleware : Forward request
Middleware->>Middleware : Validate method/body
Middleware->>Handler : Dynamic import and call handler
Handler->>External : Fetch CONTENT_API
External-->>Handler : JSON response
Handler-->>Middleware : JSON result
Middleware-->>Browser : JSON response
```

**Diagram sources**
- [vite.config.js:6-28](file://vite.config.js#L6-L28)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)

## Detailed Component Analysis

### Vercel Deployment Configuration
- Route rewrites:
  - `/api/(.*)` forwards to the corresponding serverless function.
  - All other routes fall back to `index.html` for client-side routing.
- No additional build or framework settings are defined; Vercel infers the build from the presence of Vite and package scripts.

Operational notes:
- Ensure environment variables are configured in the Vercel project settings for production builds and deployments.
- Keep API endpoints relative in the frontend so rewrites work seamlessly.

**Section sources**
- [vercel.json:1-8](file://vercel.json#L1-L8)

### Vite Configuration
- Plugins:
  - React plugin for JSX support.
  - Custom plugin named `local-api` applied only during development (`apply: "serve"`).
- Environment variables:
  - Loads env via `loadEnv(mode, server.config.envDir, "")`.
  - Exposes specific keys to `process.env`: `CONTENT_API`, `ADMIN_PASSWORD`, `GIST_ID`, `GITHUB_TOKEN`, `GET_VISIT_COUNT_API`, `UPDATE_VISIT_COUNT_API`, `GROQ_API_KEY`.
- Local API middleware:
  - Mounts `localApiMiddleware` to handle `/api/*` requests during development.

Build behavior:
- Production builds do not include the local API middleware because it is scoped to `serve`.
- The build output is intended to be served statically by Vercel.

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)

### Local API Middleware
Responsibilities:
- Route matching for `/api/*`.
- HTTP method enforcement per route.
- Request body parsing for POST requests with strict content-type and size limits.
- Dynamic handler loading from `api/*.js`.
- Error handling with appropriate status codes and JSON responses.

Key behaviors:
- Non-API paths pass through to the next middleware.
- Unknown routes return 404.
- Wrong methods return 405 with an Allow header.
- Invalid JSON returns 400.
- Oversized payloads return 413.
- Unhandled errors return 500.

```mermaid
flowchart TD
Start(["Request Received"]) --> CheckPath["Path starts with '/api/'?"]
CheckPath --> |No| Next["Call next middleware"]
CheckPath --> |Yes| MatchRoute["Match route definition"]
MatchRoute --> Found{"Route found?"}
Found --> |No| NotFound["Return 404"]
Found --> |Yes| MethodCheck["Method matches route?"]
MethodCheck --> |No| MethodNotAllowed["Return 405"]
MethodCheck --> |Yes| BodyParse["Parse POST body if present"]
BodyParse --> ValidBody{"Valid JSON object?"}
ValidBody --> |No| BadRequest["Return 400"]
ValidBody --> |Yes| LoadHandler["Dynamic import handler"]
LoadHandler --> Execute["Execute handler(req, res)"]
Execute --> End(["Response Sent"])
```

**Diagram sources**
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)

**Section sources**
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)

### Serverless API Handlers
- Content retrieval:
  - Uses `CONTENT_API` to fetch content. Returns error if undefined or upstream fails.
- Visit count:
  - Proxies to `GET_VISIT_COUNT_API` and `UPDATE_VISIT_COUNT_API`.
- Authentication and updates:
  - Admin authentication checks `ADMIN_PASSWORD`.
  - Updating gist requires `ADMIN_PASSWORD`, `GIST_ID`, and `GITHUB_TOKEN`.
- Assistant response:
  - Uses `GROQ_API_KEY` to proxy chat-completions requests.

Error handling:
- Each handler validates HTTP method and environment variables.
- Upstream failures are propagated with appropriate status codes.
- Errors include messages but avoid leaking secrets.

Frontend usage:
- Frontend utilities use relative `/api/*` endpoints, relying on Vercel rewrites.

**Section sources**
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [src/utils/api.js:1-26](file://src/utils/api.js#L1-L26)

### Scripts and Tooling
Scripts:
- `dev`: Starts Vite development server with hot reload and local API middleware.
- `build`: Produces optimized static assets for production.
- `lint`: Runs ESLint across the project.
- `preview`: Serves the built output locally for testing.

Toolchain:
- React and MUI dependencies for UI components.
- Vite with a rolldown-based override for the build engine.
- ESLint configuration for code quality.

**Section sources**
- [package.json:1-41](file://package.json#L1-L41)

### Version Control and Secrets
Ignored items:
- Logs and debug files.
- Dependency directories (`node_modules`) and build outputs (`dist`, `dist-ssr`).
- Editor-specific files and OS artifacts.
- Environment files: `.env`, `.env*.local`, and `.vercel`.

Best practices:
- Never commit secrets or local environment files.
- Use Vercel’s environment variables for production secrets.
- Keep `.github/copilot-instructions.md` updated when contracts change.

**Section sources**
- [.gitignore:1-29](file://.gitignore#L1-L29)
- [README.md:5-20](file://README.md#L5-L20)

### Local Standalone Server
A standalone Node server exists for demonstration purposes:
- Serves static files and a simple visitor count endpoint.
- Not used by Vercel or Vite; kept for local experimentation.

**Section sources**
- [server.cjs:1-57](file://server.cjs#L1-L57)

## Dependency Analysis
The following diagram shows key runtime dependencies and data flow between modules.

```mermaid
graph LR
ViteCfg["vite.config.js"] --> LocalApi["local-api.mjs"]
LocalApi --> GetGist["api/get-gist.js"]
LocalApi --> GetVisit["api/get-visitCount.js"]
GetGist --> EnvContent["ENV: CONTENT_API"]
GetVisit --> EnvVisit["ENV: GET_VISIT_COUNT_API / UPDATE_VISIT_COUNT_API"]
Frontend["src/utils/api.js"] --> Routes["vercel.json rewrites"]
Routes --> Vercel["Vercel Serverless Functions"]
```

**Diagram sources**
- [vite.config.js:6-28](file://vite.config.js#L6-L28)
- [local-api.mjs:23-92](file://local-api.mjs#L23-L92)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [vercel.json:3-6](file://vercel.json#L3-L6)
- [src/utils/api.js:1-26](file://src/utils/api.js#L1-L26)

**Section sources**
- [vite.config.js:1-29](file://vite.config.js#L1-L29)
- [local-api.mjs:1-93](file://local-api.mjs#L1-L93)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [vercel.json:1-8](file://vercel.json#L1-L8)
- [src/utils/api.js:1-26](file://src/utils/api.js#L1-L26)

## Performance Considerations
- Build optimizations:
  - Rely on Vite’s default production optimizations (code splitting, minification).
  - Avoid unnecessary large dependencies; prefer tree-shakable libraries.
- Network efficiency:
  - Cache static assets via Vercel CDN.
  - Minimize payload sizes for API responses; paginate or filter where possible.
- Serverless cold starts:
  - Keep handler dependencies minimal.
  - Reuse connections to external services when feasible.
- Frontend rendering:
  - Defer non-critical resources.
  - Use lazy loading for heavy components and routes.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Local development API not responding:
  - Ensure `.env` contains required variables and restart Vite after changes.
  - Verify request path starts with `/api/` and uses the correct HTTP method.
- Production API returns 500:
  - Confirm environment variables are set in Vercel project settings.
  - Check upstream service availability and credentials.
- Build succeeds but SPA routes break:
  - Ensure `vercel.json` includes the fallback rewrite to `index.html`.
- Large request bodies rejected:
  - The local middleware enforces a maximum body size; reduce payload or adjust expectations.

Operational tips:
- Use `npm run lint` to catch configuration and style issues early.
- Test local API adapters without writing to production services.

**Section sources**
- [README.md:5-20](file://README.md#L5-L20)
- [local-api.mjs:51-91](file://local-api.mjs#L51-L91)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)

## Conclusion
The project uses Vite for development and Vercel for production. Environment variables are loaded in development via Vite and configured in Vercel for serverless functions. Route rewrites ensure both SPA navigation and API calls work correctly. Following the documented best practices for secrets, scripts, and version control will help maintain a secure and reliable deployment pipeline.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables Reference
- `CONTENT_API`: URL for fetching content (used by content handlers).
- `ADMIN_PASSWORD`: Secret for admin authentication.
- `GIST_ID`: Identifier for the GitHub Gist being managed.
- `GITHUB_TOKEN`: Token for authenticating with GitHub APIs.
- `GET_VISIT_COUNT_API`: Endpoint to retrieve visit counts.
- `UPDATE_VISIT_COUNT_API`: Endpoint to update visit counts.
- `GROQ_API_KEY`: Key for AI assistant responses via Groq.

Security guidelines:
- Never log or expose secret values.
- Rotate secrets regularly and restrict access to authorized personnel.
- Use Vercel’s environment variables for production; keep `.env` out of version control.

**Section sources**
- [vite.config.js:14-24](file://vite.config.js#L14-L24)
- [api/get-gist.js:1-21](file://api/get-gist.js#L1-L21)
- [api/get-visitCount.js:1-28](file://api/get-visitCount.js#L1-L28)
- [.gitignore:26-28](file://.gitignore#L26-L28)

### Deployment Strategies
- Staging:
  - Create a separate Vercel project for staging.
  - Configure staging-specific environment variables.
  - Use branch previews for pull request validation.
- Production:
  - Deploy from the main branch with production environment variables.
  - Enable automatic rollbacks on failed deployments.
- Rollback procedures:
  - Use Vercel’s dashboard to revert to a previous deployment.
  - Maintain clear release notes and change logs.
- Monitoring:
  - Integrate error tracking and uptime monitoring.
  - Set up alerts for API failures and high latency.

[No sources needed since this section provides general guidance]

### Maintenance Tasks
- Regularly review and update dependencies.
- Run linting and tests before merging changes.
- Audit environment variables and permissions.
- Monitor performance metrics and optimize bottlenecks.

[No sources needed since this section provides general guidance]